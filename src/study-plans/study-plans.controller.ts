import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { StudyPlansService } from './study-plans.service.js';
import { CreateStudyPlanDto } from './dto/create-study-plan.dto.js';
import { UpdateStudyPlanDto } from './dto/update-study-plan.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';

@Controller('study-plans')
@Roles(Role.STUDENT)
export class StudyPlansController {
  constructor(private readonly studyPlansService: StudyPlansService) {}

  @Post()
  create(@Body() dto: CreateStudyPlanDto, @CurrentUser() user: { id: number }) {
    return this.studyPlansService.create(dto, user.id);
  }

  @Get()
  findAll(@CurrentUser() user: { id: number }) {
    return this.studyPlansService.findAll(user.id);
  }

  @Get('active')
  findActive(@CurrentUser() user: { id: number }) {
    return this.studyPlansService.findActive(user.id);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.studyPlansService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStudyPlanDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.studyPlansService.update(id, user.id, dto);
  }

  @Patch(':id/activate')
  activate(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.studyPlansService.activate(id, user.id);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.studyPlansService.remove(id, user.id);
  }
}
