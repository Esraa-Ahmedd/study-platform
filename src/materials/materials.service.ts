import {  Injectable, NotFoundException } from '@nestjs/common';
import { CreateMaterialDto } from './dto/create-material.dto.js';
import { UpdateMaterialDto } from './dto/update-material.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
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
    return await this.prismaService.material.create({
      data: {
        name: createMaterialDto.name,
        type: createMaterialDto.type,
        file_url: createMaterialDto.file_url,
        chapter_id: chapter.id,
      },
    });
  }


async findAll(chapterId: number, studentId: number) {
  const chapter = await this.prismaService.chapter.findFirst({
    where: {
      id: chapterId,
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

  return this.prismaService.material.findMany({
    where: {
      chapter_id: chapter.id,
    },
    orderBy: {
      created_at: 'desc',
    },
  });
}

  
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


  async update(materialId: number,studentId: number,updateMaterialDto: UpdateMaterialDto) {
    try{

    
    await this.findOne(materialId, studentId);

    return await this.prismaService.material.update({
      where: {
        id: materialId,
      },
      data: {
        ...updateMaterialDto,
      },
    });
  }
        catch(error){
     if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
              throw new NotFoundException('material not found');
        }
        
          }
      
       throw error;
        }
  }

  
  async remove(materialId: number, studentId: number) {
  await this.findOne(materialId, studentId);

     await this.prismaService.material.delete({
      where: {
        id: materialId,
      },
    });
      return {
    message: 'Material deleted successfully',
  };
  }
}