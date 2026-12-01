import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { AiProjectidDto } from './dto/Ai-ProjectId.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/client.js';
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  @Patch('ai-project')
    @Roles(Role.STUDENT)
  update( @Body() aiProjectidDto: AiProjectidDto, @CurrentUser() user:{id:number}) {
    return this.usersService.saveAiProject(aiProjectidDto, user.id);
  }


}
