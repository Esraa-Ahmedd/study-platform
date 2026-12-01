
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AiProjectidDto } from './dto/Ai-ProjectId.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  async saveAiProject(
    aiProjectidDto: AiProjectidDto,
    userId: number,
  ) {
    const user = await this.prismaService.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        ai_project_id: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

  
    if (user.ai_project_id) {
      if (user.ai_project_id === aiProjectidDto.ai_project_id) {
        return {
          message: 'AI Project already saved',
          ai_project_id: user.ai_project_id,
        };
      }

      throw new ConflictException(
        'AI Project already assigned to this user',
      );
    }

    try {
      const updatedUser = await this.prismaService.user.update({
        where: {
          id: userId,
        },
        data: {
          ai_project_id: aiProjectidDto.ai_project_id,
        },
        select: {
          id: true,
          ai_project_id: true,
        },
      });

      return {
        message: 'AI Project saved successfully',
        user: updatedUser,
      };
    } catch (error) {
      // Handle duplicate AI Project ID
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This AI Project ID is already assigned to another user',
        );
      }

      throw error;
    }
  }
}
