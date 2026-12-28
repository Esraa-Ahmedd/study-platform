import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';

import { createObserveModule } from '@nestjs/observe';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ThrottlerModule } from '@nestjs/throttler';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { LinkingModule } from './linking/linking.module.js';
import { SubjectsModule } from './subjects/subjects.module.js';
import { ChaptersModule } from './chapters/chapters.module.js';
import { MaterialsModule } from './materials/materials.module.js';
import { StorageModule } from './storage/storage.module.js';
import { StudyPlansModule } from './study-plans/study-plans.module.js';
import { QuizScoresModule } from './quiz-scores/quiz-scores.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 900000,
        limit: 5,
      },
    ]),
    PrismaModule,
    UsersModule,
    AuthModule,
    LinkingModule,
    SubjectsModule,
    ChaptersModule,
    MaterialsModule,
    StorageModule,
    StudyPlansModule,
    QuizScoresModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,

    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },

    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
