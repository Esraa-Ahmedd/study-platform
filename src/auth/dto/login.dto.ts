import { IsEmail,IsInt,IsString, MaxLength, Min, MinLength,} from "class-validator";

export class LoginDto{
  @IsEmail()
    email:string;
       @IsString()
     @MinLength(8)
      @MaxLength(30)
    password:string;

}