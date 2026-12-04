
import { IsEnum, IsInt, IsNotEmpty, IsString, IsUrl, MaxLength, Min } from 'class-validator';
import { MaterialType } from '../../generated/prisma/client.js';
import { Type } from 'class-transformer';

export class CreateMaterialDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;
  @IsEnum(MaterialType)
  type: MaterialType;
@Type(()=> Number)
  @IsInt()
  @Min(1)
  chapter_id: number;
}
