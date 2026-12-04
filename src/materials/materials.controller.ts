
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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Headers,
  Res,
  StreamableFile,
} from '@nestjs/common';

import type { Response } from 'express';

import { FileInterceptor } from '@nestjs/platform-express';

import { MaterialsService } from './materials.service.js';

import { CreateMaterialDto } from './dto/create-material.dto.js';
import { UpdateMaterialDto } from './dto/update-material.dto.js';

import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { Role } from '../generated/prisma/client.js';

import { multerOptions } from './multer.config.js';

@Controller('materials')
@Roles(Role.STUDENT)
export class MaterialsController {
  constructor(
    private readonly materialsService: MaterialsService,
  ) {}

  // Create material with file upload
  @Post()
  @UseInterceptors(
    FileInterceptor('file', multerOptions),
  )
  create(
    @Body() createMaterialDto: CreateMaterialDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: { id: number },
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return this.materialsService.create(
      createMaterialDto,
      file,
      user.id,
    );
  }

  // Get all materials in a chapter
  @Get()
  findAll(
    @Query('chapterId', ParseIntPipe) chapterId: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.materialsService.findAll(
      chapterId,
      user.id,
    );
  }

  // Get one material information
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.materialsService.findOne(
      id,
      user.id,
    );
  }

  // View or download file
  @Get(':id/file')
  async getFile(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    // Support a single HTTP byte range
    if (
      range &&
      !/^bytes=(\d*)-(\d*)$/.test(range)
    ) {
      throw new BadRequestException(
        'Invalid file range',
      );
    }

    const file = await this.materialsService.getFile(
      id,
      user.id,
      range,
    );

    response.status(range ? 206 : 200);

    response.setHeader(
      'Content-Type',
      file.mimeType,
    );

    response.setHeader(
      'Content-Disposition',
      `inline; filename="${file.filename}"`,
    );

    response.setHeader(
      'Accept-Ranges',
      'bytes',
    );

    if (file.contentLength !== undefined) {
      response.setHeader(
        'Content-Length',
        file.contentLength,
      );
    }

    if (file.contentRange) {
      response.setHeader(
        'Content-Range',
        file.contentRange,
      );
    }

    return new StreamableFile(file.body);
  }

  // Update material information
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
    @Body() updateMaterialDto: UpdateMaterialDto,
  ) {
    return this.materialsService.update(
      id,
      user.id,
      updateMaterialDto,
    );
  }

  // Delete material
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number },
  ) {
    return this.materialsService.remove(
      id,
      user.id,
    );
  }
}
