
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';

import { CreateMaterialDto } from './dto/create-material.dto.js';
import { UpdateMaterialDto } from './dto/update-material.dto.js';

import { MaterialType } from '../generated/prisma/client.js';

import { extname, basename } from 'node:path';

// Get MaterialType from MIME type
function getMaterialTypeFromMime(
  mimeType: string,
): MaterialType | null {
  const mimeTypes: Record<string, MaterialType> = {
    'application/pdf': MaterialType.PDF,
    'image/jpeg': MaterialType.IMAGE,
    'image/png': MaterialType.IMAGE,
    'image/webp': MaterialType.IMAGE,
    'video/mp4': MaterialType.VIDEO,
    'video/webm': MaterialType.VIDEO,
    'video/quicktime': MaterialType.VIDEO,
  };

  return mimeTypes[mimeType] ?? null;
}

// Get MaterialType from file extension
function getMaterialTypeFromExtension(
  filename: string,
): MaterialType | null {
  const extension = extname(filename).toLowerCase();

  const extensions: Record<string, MaterialType> = {
    '.pdf': MaterialType.PDF,
    '.jpg': MaterialType.IMAGE,
    '.jpeg': MaterialType.IMAGE,
    '.png': MaterialType.IMAGE,
    '.webp': MaterialType.IMAGE,
    '.mp4': MaterialType.VIDEO,
    '.webm': MaterialType.VIDEO,
    '.mov': MaterialType.VIDEO,
  };

  return extensions[extension] ?? null;
}

@Injectable()
export class MaterialsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  // Create material
  async create(
    createMaterialDto: CreateMaterialDto,
    file: Express.Multer.File,
    studentId: number,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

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

    const uploadedFile =
      await this.storageService.uploadFile(file);

    try {
      const actualType = getMaterialTypeFromMime(
        uploadedFile.mimeType,
      );

      if (
        !actualType ||
        actualType !== createMaterialDto.type
      ) {
        throw new BadRequestException(
          'Selected material type does not match the uploaded file',
        );
      }

      return await this.prismaService.material.create({
        data: {
          name: createMaterialDto.name,
          type: createMaterialDto.type,
          chapter_id: chapter.id,
          file_url: uploadedFile.key,
        },
      });
    } catch (error) {
      await this.storageService
        .deleteFile(uploadedFile.key)
        .catch((deleteError) => {
          console.error(
            'Failed to clean up uploaded MinIO file:',
            deleteError,
          );
        });

      throw error;
    }
  }

  // Get all materials in a chapter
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
        chapter_id: chapterId,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  // Get one material
  async findOne(materialId: number, studentId: number) {
    const material =
      await this.prismaService.material.findFirst({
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

  // Update material information
  async update(
    materialId: number,
    studentId: number,
    updateMaterialDto: UpdateMaterialDto,
  ) {
    const material = await this.findOne(
      materialId,
      studentId,
    );

    if (updateMaterialDto.type) {
      const actualType = getMaterialTypeFromExtension(
        material.file_url,
      );

      if (
        !actualType ||
        actualType !== updateMaterialDto.type
      ) {
        throw new BadRequestException(
          'Selected material type does not match the uploaded file',
        );
      }
    }

    return this.prismaService.material.update({
      where: {
        id: materialId,
      },
      data: updateMaterialDto,
    });
  }

  // Delete material and its file
  async remove(materialId: number, studentId: number) {
    const material = await this.findOne(
      materialId,
      studentId,
    );

    await this.prismaService.material.delete({
      where: {
        id: materialId,
      },
    });

    await this.storageService
      .deleteFile(material.file_url)
      .catch((error) => {
        // The database record is already deleted.
        // Log the storage error so it can be investigated.
        console.error(
          'Material deleted from database, but MinIO cleanup failed:',
          error,
        );
      });

    return {
      message: 'Material deleted successfully',
    };
  }

  // Get file from MinIO through NestJS
  async getFile(
    materialId: number,
    studentId: number,
    range?: string,
  ) {
    const material = await this.findOne(
      materialId,
      studentId,
    );

    const key = material.file_url;

    // Validate stored object key
    if (
      !key ||
      key.includes('\\') ||
      key.startsWith('/') ||
      key.split('/').includes('..') ||
      !key.startsWith('materials/') ||
      key.split('/').length !== 2
    ) {
      throw new NotFoundException('File not found');
    }

    const extension = extname(key).toLowerCase();

    const mimeTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.mov': 'video/quicktime',
    };

    const mimeType = mimeTypes[extension];

    if (!mimeType) {
      throw new NotFoundException(
        'Unsupported file type',
      );
    }

    const storedFile = await this.storageService.getFile(
      key,
      range,
    );

    return {
      ...storedFile,
      mimeType,
      filename: basename(key),
    };
  }
}
