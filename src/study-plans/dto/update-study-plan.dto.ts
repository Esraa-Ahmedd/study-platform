import { PartialType } from '@nestjs/mapped-types';
import { CreateStudyPlanDto } from './create-study-plan.dto.js';

export class UpdateStudyPlanDto extends PartialType(CreateStudyPlanDto) {}
