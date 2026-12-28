import { IsInt, IsNumber, Min } from 'class-validator';

export class CreateQuizScoreDto {
  @IsInt()
  subject_id: number;

  @IsNumber()
  @Min(0)
  score: number;

  @IsNumber()
  @Min(1)
  max_score: number;
}
