
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateChapterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsInt()
  @Min(1)
  subject_id: number;
}
