import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ChaptersService } from './chapters.service.js';
import { CreateChapterDto } from './dto/create-chapter.dto.js';
import { UpdateChapterDto } from './dto/update-chapter.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';

@Controller('chapters')
@Roles(Role.STUDENT)
export class ChaptersController {
  constructor(private readonly chaptersService: ChaptersService) {}

  @Post()
  create(
    @Body() createChapterDto: CreateChapterDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.chaptersService.create(createChapterDto, user.id);
  }

  @Get()
  findAll(
    @Query('subjectId', ParseIntPipe) subjectId: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.chaptersService.findAll(subjectId, user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: { id: number }) {
    return this.chaptersService.findOne(+id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: { id: number },
    @Body() updateChapterDto: UpdateChapterDto,
  ) {
    return this.chaptersService.update(+id, user.id, updateChapterDto);
  }

  @Patch(':id/toggle')
  toggleComplete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.chaptersService.toggleComplete(id, user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: { id: number }) {
    return this.chaptersService.remove(+id, user.id);
  }
}
