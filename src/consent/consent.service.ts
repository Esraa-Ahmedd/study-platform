import { ForbiddenException, Injectable } from '@nestjs/common';
import { LinkStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateConsentDto } from './dto/update-consent.dto.js';

@Injectable()
export class ConsentService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyConsent(studentId: number) {
    const consent = await this.prisma.studentConsent.findUnique({
      where: { student_id: studentId },
    });

    if (!consent) {
      return {
        student_id: studentId,
        share_with_parent: false,
        phone_usage_tracking: false,
      };
    }

    return consent;
  }

  async updateMyConsent(studentId: number, dto: UpdateConsentDto) {
    return this.prisma.studentConsent.upsert({
      where: { student_id: studentId },
      create: {
        student_id: studentId,
        share_with_parent: dto.share_with_parent ?? false,
        phone_usage_tracking: dto.phone_usage_tracking ?? false,
      },
      update: {
        ...(dto.share_with_parent !== undefined && {
          share_with_parent: dto.share_with_parent,
        }),
        ...(dto.phone_usage_tracking !== undefined && {
          phone_usage_tracking: dto.phone_usage_tracking,
        }),
      },
    });
  }

  async getStudentConsentForParent(parentId: number, studentId: number) {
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

    return this.getMyConsent(studentId);
  }
}
