import { IsInt, IsNotEmpty } from "class-validator";

export class AiProjectidDto {
    @IsNotEmpty()
    @IsInt()
ai_project_id:number;
    
}
