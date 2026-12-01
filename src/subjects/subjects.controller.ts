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
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';
import { SubjectsService } from './subjects.service.js';
import { CreateSubjectDto } from './dto/create-subject.dto.js';
import { UpdateSubjectDto } from './dto/update-subject.dto.js';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';

@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Post()
  @Roles(Role.STUDENT)
  createSubject(
    @CurrentUser() user: { id: number; role: Role },
    @Body() dto: CreateSubjectDto,
  ) {
    return this.subjectsService.createSubject(user.id, dto);
  }

  @Get()
  @Roles(Role.STUDENT)
  getMySubjects(@CurrentUser() user: { id: number; role: Role }) {
    return this.subjectsService.getMySubjects(user.id);
  }

  @Get('student/:studentId')
  @Roles(Role.PARENT)
  getStudentSubjects(
    @CurrentUser() user: { id: number; role: Role },
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.subjectsService.getStudentSubjectsForParent(user.id, studentId);
  }

  @Get(':id')
  @Roles(Role.STUDENT)
  getMySubjectById(
    @CurrentUser() user: { id: number; role: Role },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.subjectsService.getMySubjectById(user.id, id);
  }

  @Patch(':id')
  @Roles(Role.STUDENT)
  updateSubject(
    @CurrentUser() user: { id: number; role: Role },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSubjectDto,
  ) {
    return this.subjectsService.updateSubject(user.id, id, dto);
  }

  @Delete(':id')
  @Roles(Role.STUDENT)
  deleteSubject(
    @CurrentUser() user: { id: number; role: Role },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.subjectsService.deleteSubject(user.id, id);
  }

  @Post(':subjectId/chapters')
  @Roles(Role.STUDENT)
  createChapter(
    @CurrentUser() user: { id: number; role: Role },
    @Param('subjectId', ParseIntPipe) subjectId: number,
    @Body() dto: CreateChapterDto,
  ) {
    return this.subjectsService.createChapter(user.id, subjectId, dto);
  }

  @Patch('chapters/:chapterId')
  @Roles(Role.STUDENT)
  updateChapter(
    @CurrentUser() user: { id: number; role: Role },
    @Param('chapterId', ParseIntPipe) chapterId: number,
    @Body() dto: UpdateChapterDto,
  ) {
    return this.subjectsService.updateChapter(user.id, chapterId, dto);
  }

  @Delete('chapters/:chapterId')
  @Roles(Role.STUDENT)
  deleteChapter(
    @CurrentUser() user: { id: number; role: Role },
    @Param('chapterId', ParseIntPipe) chapterId: number,
  ) {
    return this.subjectsService.deleteChapter(user.id, chapterId);
  }
}
