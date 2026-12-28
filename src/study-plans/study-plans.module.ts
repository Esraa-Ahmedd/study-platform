import { Module } from '@nestjs/common';
import { StudyPlansService } from './study-plans.service.js';
import { StudyPlansController } from './study-plans.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [StudyPlansController],
  providers: [StudyPlansService],
})
export class StudyPlansModule {}
