import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMaterialDto } from './dto/create-material.dto.js';
import { UpdateMaterialDto } from './dto/update-material.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MaterialsService {
  constructor(private prismaService: PrismaService) {}

  // Create Material
  async create(createMaterialDto: CreateMaterialDto, studentId: number) {

    // Check if the Chapter exists and belongs to the student
    const chapter = await this.prismaService.chapter.findFirst({
      where: {
        id: createMaterialDto.chapter_id,
        subject: {
          student_id: studentId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    // Create Material
    return this.prismaService.material.create({
      data: {
        name: createMaterialDto.name,
        type: createMaterialDto.type,
        file_url: createMaterialDto.file_url,
        chapter_id: chapter.id,
      },
    });
  }

  // Get all Materials
  findAll(chapterId: number, studentId: number) {
    return this.prismaService.material.findMany({
      where: {
        chapter_id: chapterId,
        chapter: {
          subject: {
            student_id: studentId,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  // Get one Material
  async findOne(materialId: number, studentId: number) {
    const material = await this.prismaService.material.findFirst({
      where: {
        id: materialId,
        chapter: {
          subject: {
            student_id: studentId,
          },
        },
      },
    });

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    return material;
  }

  // Update Material
  async update(
    materialId: number,
    studentId: number,
    updateMaterialDto: UpdateMaterialDto,
  ) {
    await this.findOne(materialId, studentId);

    return this.prismaService.material.update({
      where: {
        id: materialId,
      },
      data: {
        ...updateMaterialDto,
      },
    });
  }

  // Delete Material
  async remove(materialId: number, studentId: number) {
    await this.findOne(materialId, studentId);

    return this.prismaService.material.delete({
      where: {
        id: materialId,
      },
    });
  }
}