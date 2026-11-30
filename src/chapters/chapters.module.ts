import { Module } from '@nestjs/common';
import { ChaptersService } from './chapters.service.js';
import { ChaptersController } from './chapters.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports:[PrismaModule],
  controllers: [ChaptersController],
  providers: [ChaptersService],
})
export class ChaptersModule {}
