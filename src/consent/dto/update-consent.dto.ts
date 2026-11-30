import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateConsentDto {
  @IsOptional()
  @IsBoolean()
  share_with_parent?: boolean;

  @IsOptional()
  @IsBoolean()
  phone_usage_tracking?: boolean;
}
