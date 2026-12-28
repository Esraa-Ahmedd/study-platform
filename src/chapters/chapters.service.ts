import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
@Injectable()
export class ChaptersService {
  constructor(private prismaService: PrismaService) {}

  async create(createChapterDto: CreateChapterDto, studentId: number) {
    // Check if the Subject exist
    const subject = await this.prismaService.subject.findFirst({
      where: {
        card_id: createChapterDto.subject_id,
        student_id: studentId,
      },
      select: {
        card_id: true,
      },
    });
    if (!subject) {
      throw new NotFoundException('Subject not found');
    }
    // Create Chapter
    return this.prismaService.chapter.create({
      data: {
        name: createChapterDto.name,
        subject_id: subject.card_id,
      },
    });
  }

  async findAll(subjectId: number, studentId: number) {
    const subject = await this.prismaService.subject.findFirst({
      where: {
        card_id: subjectId,
        student_id: studentId,
      },
      select: {
        card_id: true,
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return this.prismaService.chapter.findMany({
      where: {
        subject_id: subject.card_id,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(chapterId: number, studentId: number) {
    const chapter = await this.prismaService.chapter.findFirst({
      where: {
        id: chapterId,
        subject: {
          student_id: studentId,
        },
      },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    return chapter;
  }

  async update(
    chapterId: number,
    studentId: number,
    updateChapterDto: UpdateChapterDto,
  ) {
    try {
      await this.findOne(chapterId, studentId);
      return await this.prismaService.chapter.update({
        where: {
          id: chapterId,
        },
        data: {
          ...updateChapterDto,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('chapter not found');
        }
      }

      throw error;
    }
  }

  async remove(chapterId: number, studentId: number) {
    await this.findOne(chapterId, studentId);

    this.prismaService.chapter.delete({
      where: {
        id: chapterId,
      },
    });
    return {
      message: 'chapter deleted successfully',
    };
  }
  async toggleComplete(chapterId: number, studentId: number) {
    const chapter = await this.findOne(chapterId, studentId);
    const nextState = !chapter.is_completed;

    return this.prismaService.chapter.update({
      where: {
        id: chapterId,
      },
      data: {
        is_completed: nextState,
        completed_at: nextState ? new Date() : null,
      },
    });
  }
}
