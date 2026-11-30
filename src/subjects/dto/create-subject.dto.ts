import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateSubjectDto {
   @IsString()
   @IsNotEmpty()
   @MaxLength(50)
  name:string;
}
