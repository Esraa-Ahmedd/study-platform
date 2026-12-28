import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudyPlanDto } from './dto/create-study-plan.dto.js';
import { UpdateStudyPlanDto } from './dto/update-study-plan.dto.js';

@Injectable()
export class StudyPlansService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateStudyPlanDto, userId: number) {
    return this.prisma.studyPlan.create({
      data: {
        user_id: userId,
        name: dto.name,
        note: dto.note,
        exams: dto.exams,
        plan: dto.plan,
        preferences: dto.preferences,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        end_date: dto.end_date ? new Date(dto.end_date) : undefined,
        is_active: false,
      },
    });
  }

  async findAll(userId: number) {
    return this.prisma.studyPlan.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  }

  async findActive(userId: number) {
    const activePlan = await this.prisma.studyPlan.findFirst({
      where: { user_id: userId, is_active: true },
    });

    if (!activePlan) {
      throw new NotFoundException('No active study plan found');
    }

    return activePlan;
  }

  async findOne(id: number, userId: number) {
    const plan = await this.prisma.studyPlan.findFirst({
      where: { id, user_id: userId },
    });

    if (!plan) {
      throw new NotFoundException(`Study plan #${id} not found`);
    }

    return plan;
  }

  async update(id: number, userId: number, dto: UpdateStudyPlanDto) {
    await this.findOne(id, userId);

    return this.prisma.studyPlan.update({
      where: { id },
      data: {
        ...dto,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        end_date: dto.end_date ? new Date(dto.end_date) : undefined,
      },
    });
  }

  async activate(id: number, userId: number) {
    await this.findOne(id, userId);

    return this.prisma.$transaction(async (tx) => {
      await tx.studyPlan.updateMany({
        where: { user_id: userId, is_active: true },
        data: { is_active: false },
      });

      return tx.studyPlan.update({
        where: { id },
        data: { is_active: true },
      });
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId);

    return this.prisma.studyPlan.delete({
      where: { id },
    });
  }
}
