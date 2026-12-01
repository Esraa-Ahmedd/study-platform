import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ChapterStatus, LinkStatus } from '../generated/prisma/client.js';
import { CreateSubjectDto } from './dto/create-subject.dto.js';
import { UpdateSubjectDto } from './dto/update-subject.dto.js';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private async recalculateSubjectProgress(subjectId: number) {
    const chapters = await this.prisma.chapter.findMany({
      where: { subject_id: subjectId },
      select: { status: true },
    });

    const total = chapters.length;
    const completed = chapters.filter(
      (ch) => ch.status === ChapterStatus.COMPLETED,
    ).length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    return this.prisma.subject.update({
      where: { id: subjectId },
      data: { progress },
    });
  }

  private async verifySubjectOwnership(studentId: number, subjectId: number) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    if (subject.student_id !== studentId) {
      throw new ForbiddenException('You do not have access to this subject');
    }

    return subject;
  }

  async createSubject(studentId: number, dto: CreateSubjectDto) {
    if (dto.ai_project_id) {
      const existing = await this.prisma.subject.findUnique({
        where: { ai_project_id: dto.ai_project_id },
      });
      if (existing) {
        throw new ConflictException('ai_project_id is already assigned');
      }
    }

    return this.prisma.subject.create({
      data: {
        student_id: studentId,
        name: dto.name,
        ai_project_id: dto.ai_project_id,
      },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async getMySubjects(studentId: number) {
    return this.prisma.subject.findMany({
      where: { student_id: studentId },
      orderBy: { created_at: 'desc' },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async getMySubjectById(studentId: number, subjectId: number) {
    await this.verifySubjectOwnership(studentId, subjectId);

    return this.prisma.subject.findUnique({
      where: { id: subjectId },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async updateSubject(
    studentId: number,
    subjectId: number,
    dto: UpdateSubjectDto,
  ) {
    await this.verifySubjectOwnership(studentId, subjectId);

    if (dto.ai_project_id) {
      const existing = await this.prisma.subject.findUnique({
        where: { ai_project_id: dto.ai_project_id },
      });
      if (existing && existing.id !== subjectId) {
        throw new ConflictException('ai_project_id is already assigned');
      }
    }

    return this.prisma.subject.update({
      where: { id: subjectId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.ai_project_id !== undefined && {
          ai_project_id: dto.ai_project_id,
        }),
      },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async deleteSubject(studentId: number, subjectId: number) {
    await this.verifySubjectOwnership(studentId, subjectId);

    await this.prisma.subject.delete({
      where: { id: subjectId },
    });

    return { message: 'Subject deleted successfully' };
  }

  async createChapter(
    studentId: number,
    subjectId: number,
    dto: CreateChapterDto,
  ) {
    await this.verifySubjectOwnership(studentId, subjectId);

    let order = dto.order;
    if (order === undefined) {
      const count = await this.prisma.chapter.count({
        where: { subject_id: subjectId },
      });
      order = count + 1;
    }

    const chapter = await this.prisma.chapter.create({
      data: {
        subject_id: subjectId,
        title: dto.title,
        status: dto.status ?? ChapterStatus.NOT_STARTED,
        order,
      },
    });

    const updatedSubject = await this.recalculateSubjectProgress(subjectId);

    return {
      chapter,
      subject_progress: updatedSubject.progress,
    };
  }

  async updateChapter(
    studentId: number,
    chapterId: number,
    dto: UpdateChapterDto,
  ) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    if (chapter.subject.student_id !== studentId) {
      throw new ForbiddenException('You do not have access to this chapter');
    }

    const updatedChapter = await this.prisma.chapter.update({
      where: { id: chapterId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.order !== undefined && { order: dto.order }),
      },
    });

    const updatedSubject = await this.recalculateSubjectProgress(
      chapter.subject_id,
    );

    return {
      chapter: updatedChapter,
      subject_progress: updatedSubject.progress,
    };
  }

  async deleteChapter(studentId: number, chapterId: number) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    if (chapter.subject.student_id !== studentId) {
      throw new ForbiddenException('You do not have access to this chapter');
    }

    await this.prisma.chapter.delete({
      where: { id: chapterId },
    });

    const updatedSubject = await this.recalculateSubjectProgress(
      chapter.subject_id,
    );

    return {
      message: 'Chapter deleted successfully',
      subject_progress: updatedSubject.progress,
    };
  }

  async getStudentSubjectsForParent(parentId: number, studentId: number) {
    const link = await this.prisma.parentStudent.findUnique({
      where: {
        parent_id_student_id: {
          parent_id: parentId,
          student_id: studentId,
        },
      },
    });

    if (!link || link.status !== LinkStatus.ACCEPTED) {
      throw new ForbiddenException('You are not linked to this student');
    }

    const consent = await this.prisma.studentConsent.findUnique({
      where: { student_id: studentId },
    });

    if (!consent || !consent.share_with_parent) {
      throw new ForbiddenException(
        'Student has not enabled sharing subjects and progress with parent',
      );
    }

    return this.prisma.subject.findMany({
      where: { student_id: studentId },
      orderBy: { created_at: 'desc' },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }
}
