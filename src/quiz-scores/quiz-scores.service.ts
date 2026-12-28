import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateQuizScoreDto } from './dto/create-quiz-score.dto.js';

@Injectable()
export class QuizScoresService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateQuizScoreDto, studentId: number) {
    if (dto.score > dto.max_score) {
      throw new BadRequestException('Score cannot be greater than max_score');
    }

    const subject = await this.prismaService.subject.findFirst({
      where: {
        card_id: dto.subject_id,
        student_id: studentId,
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return this.prismaService.quizScore.create({
      data: {
        student_id: studentId,
        subject_id: dto.subject_id,
        score: dto.score,
        max_score: dto.max_score,
      },
    });
  }

  async findAll(studentId: number, subjectId?: number) {
    return this.prismaService.quizScore.findMany({
      where: {
        student_id: studentId,
        ...(subjectId ? { subject_id: subjectId } : {}),
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }
}
