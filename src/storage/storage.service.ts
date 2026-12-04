
import {
  Injectable,
  OnModuleInit,
  InternalServerErrorException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import {
  S3Client,
  CreateBucketCommand,
  HeadBucketCommand,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

import { randomUUID } from 'node:crypto';
import { fileTypeFromBuffer } from 'file-type';
import { Readable } from 'node:stream';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(private readonly configService: ConfigService) {
    this.bucket =
      this.configService.getOrThrow<string>('MINIO_BUCKET');

    this.s3 = new S3Client({
      endpoint:
        this.configService.getOrThrow<string>('MINIO_ENDPOINT'),

      region: this.configService.get<string>(
        'MINIO_REGION',
        'us-east-1',
      ),

      credentials: {
        accessKeyId:
          this.configService.getOrThrow<string>(
            'MINIO_ACCESS_KEY',
          ),

        secretAccessKey:
          this.configService.getOrThrow<string>(
            'MINIO_SECRET_KEY',
          ),
      },

      forcePathStyle: true,
    });
  }

  // Check bucket when application starts
  async onModuleInit() {
    try {
      await this.s3.send(
        new HeadBucketCommand({
          Bucket: this.bucket,
        }),
      );
    } catch (error: any) {
      const isBucketMissing =
        error?.$metadata?.httpStatusCode === 404 ||
        error?.name === 'NotFound' ||
        error?.name === 'NoSuchBucket';

      if (!isBucketMissing) {
        console.error('MinIO connection failed:', error);

        throw new InternalServerErrorException(
          'Could not connect to file storage',
        );
      }

      try {
        await this.s3.send(
          new CreateBucketCommand({
            Bucket: this.bucket,
          }),
        );
      } catch (createError: any) {
        // Another application instance may have created it.
        if (
          createError?.name !== 'BucketAlreadyOwnedByYou' &&
          createError?.name !== 'BucketAlreadyExists'
        ) {
          console.error(
            'MinIO bucket creation failed:',
            createError,
          );

          throw new InternalServerErrorException(
            'Could not initialize file storage',
          );
        }
      }
    }
  }

  // Upload file to MinIO
  async uploadFile(file: Express.Multer.File) {
    if (!file?.buffer || file.buffer.length === 0) {
      throw new BadRequestException('File is empty or missing');
    }

    const detectedType = await fileTypeFromBuffer(file.buffer);

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    if (
      !detectedType ||
      !allowedTypes.includes(detectedType.mime)
    ) {
      throw new BadRequestException(
        'Unsupported or invalid file type',
      );
    }

    const key = `materials/${randomUUID()}.${detectedType.ext}`;

    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: detectedType.mime,
        }),
      );

      return {
        key,
        mimeType: detectedType.mime,
        size: file.size,
      };
    } catch (error) {
      console.error('MinIO upload failed:', error);

      throw new InternalServerErrorException(
        'File upload failed',
      );
    }
  }

  // Get file as a stream, with optional video range support
  async getFile(key: string, range?: string) {
    try {
      const result = await this.s3.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
          ...(range ? { Range: range } : {}),
        }),
      );

      if (
        !result.Body ||
        typeof (result.Body as any).pipe !== 'function'
      ) {
        throw new InternalServerErrorException(
          'Could not read stored file',
        );
      }

      return {
        body: result.Body as Readable,
        contentType: result.ContentType,
        contentLength: result.ContentLength,
        contentRange: result.ContentRange,
        acceptRanges: result.AcceptRanges,
      };
    } catch (error: any) {
      if (
        error?.name === 'NoSuchKey' ||
        error?.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('File not found');
      }

      if (error instanceof NotFoundException) {
        throw error;
      }

      if (error?.$metadata?.httpStatusCode === 416) {
        throw new BadRequestException(
          'Requested file range is not satisfiable',
        );
      }

      console.error('MinIO file retrieval failed:', error);

      throw new InternalServerErrorException(
        'Could not retrieve file',
      );
    }
  }

  // Delete file from MinIO
  async deleteFile(key: string) {
    try {
      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return {
        message: 'File deleted successfully',
      };
    } catch (error) {
      console.error('MinIO file deletion failed:', error);

      throw new InternalServerErrorException(
        'Could not delete file from storage',
      );
    }
  }
}
