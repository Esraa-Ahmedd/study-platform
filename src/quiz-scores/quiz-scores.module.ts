import { Module } from '@nestjs/common';
import { QuizScoresService } from './quiz-scores.service.js';
import { QuizScoresController } from './quiz-scores.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [QuizScoresController],
  providers: [QuizScoresService],
})
export class QuizScoresModule {}
