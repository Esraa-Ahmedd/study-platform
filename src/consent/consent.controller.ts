import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';
import { ConsentService } from './consent.service.js';
import { UpdateConsentDto } from './dto/update-consent.dto.js';

@Controller('consent')
export class ConsentController {
  constructor(private readonly consentService: ConsentService) {}

  @Get('me')
  @Roles(Role.STUDENT)
  getMyConsent(@CurrentUser() user: { id: number; role: Role }) {
    return this.consentService.getMyConsent(user.id);
  }

  @Patch('me')
  @Roles(Role.STUDENT)
  updateMyConsent(
    @CurrentUser() user: { id: number; role: Role },
    @Body() dto: UpdateConsentDto,
  ) {
    return this.consentService.updateMyConsent(user.id, dto);
  }

  @Get('student/:studentId')
  @Roles(Role.PARENT)
  getStudentConsent(
    @CurrentUser() user: { id: number; role: Role },
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.consentService.getStudentConsentForParent(user.id, studentId);
  }
}
