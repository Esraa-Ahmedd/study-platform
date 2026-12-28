import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSubjectDto } from './dto/create-subject.dto.js';
import { UpdateSubjectDto } from './dto/update-subject.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
@Injectable()
export class SubjectsService {
  constructor(private prismaService: PrismaService) {}
  async create(createSubjectDto: CreateSubjectDto, studentId: number) {
    try {
      return await this.prismaService.subject.create({
        data: {
          name: createSubjectDto.name,
          student_id: studentId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You already have a subject with this name',
        );
      }

      throw error;
    }
  }

  findAll(studentId: number) {
    return this.prismaService.subject.findMany({
      where: {
        student_id: studentId,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(cardId: number, studentId: number) {
    const subject = await this.prismaService.subject.findUnique({
      where: {
        card_id: cardId,
        student_id: studentId,
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }
    return subject;
  }

  async update(
    cardId: number,
    studentId: number,
    updateSubjectDto: UpdateSubjectDto,
  ) {
    try {
      return await this.prismaService.subject.update({
        where: {
          card_id: cardId,
          student_id: studentId,
        },
        data: {
          ...updateSubjectDto,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Subject not found');
        }
        if (error.code === 'P2002') {
          throw new ConflictException(
            'You already have a subject with this name',
          );
        }
      }

      throw error;
    }
  }
  async remove(cardId: number, studentId: number) {
    try {
      const subject = await this.prismaService.subject.delete({
        where: {
          card_id: cardId,
          student_id: studentId,
        },
      });
      return {
        message: 'subject deleted successfully',
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Subject not found');
      }

      throw error;
    }
  }
  async getProgress(cardId: number, studentId: number) {
    const subject = await this.prismaService.subject.findUnique({
      where: {
        card_id: cardId,
        student_id: studentId,
      },
      include: {
        chapters: {
          select: {
            is_completed: true,
          },
        },
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    const total_chapters = subject.chapters.length;
    const completed_chapters = subject.chapters.filter(
      (c) => c.is_completed,
    ).length;
    const progress_percentage =
      total_chapters === 0
        ? 0
        : Math.round((completed_chapters / total_chapters) * 100);

    return {
      subject_id: subject.card_id,
      total_chapters,
      completed_chapters,
      progress_percentage,
    };
  }
}
