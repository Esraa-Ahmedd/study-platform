import {
  Body,
  Controller,
  Get,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { QuizScoresService } from './quiz-scores.service.js';
import { CreateQuizScoreDto } from './dto/create-quiz-score.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('quiz-scores')
@Roles(Role.STUDENT)
export class QuizScoresController {
  constructor(private readonly quizScoresService: QuizScoresService) {}

  @Post()
  create(@Body() dto: CreateQuizScoreDto, @CurrentUser() user: { id: number }) {
    return this.quizScoresService.create(dto, user.id);
  }

  @Get()
  findAll(
    @CurrentUser() user: { id: number },
    @Query('subject_id', new ParseIntPipe({ optional: true }))
    subjectId?: number,
  ) {
    return this.quizScoresService.findAll(user.id, subjectId);
  }
}
