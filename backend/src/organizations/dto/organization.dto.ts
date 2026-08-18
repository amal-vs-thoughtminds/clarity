import {
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class EnrichCompanyDto {
  @IsOptional()
  @IsString()
  name?: string;

  @ValidateIf((o) => !!o.websiteUrl)
  @IsUrl({ require_protocol: false })
  @IsOptional()
  websiteUrl?: string;
}

export class CreateOrganizationDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsOptional()
  @IsString()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  domain?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsArray()
  techStack?: string[];

  @IsOptional()
  @IsString()
  primaryCloud?: string;

  @IsOptional()
  @IsArray()
  strategicGoals?: string[];

  @IsOptional()
  @IsArray()
  complianceStandards?: string[];

  @IsOptional()
  @IsString()
  dataMaturity?: 'Emerging' | 'Scaling' | 'Enterprise Advanced';

  @IsOptional()
  @IsString()
  summary?: string;
}

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  domain?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsArray()
  techStack?: string[];

  @IsOptional()
  @IsString()
  primaryCloud?: string;

  @IsOptional()
  @IsArray()
  strategicGoals?: string[];

  @IsOptional()
  @IsArray()
  complianceStandards?: string[];

  @IsOptional()
  @IsString()
  dataMaturity?: 'Emerging' | 'Scaling' | 'Enterprise Advanced';

  @IsOptional()
  @IsString()
  summary?: string;
}

export class AddMemberDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  role?: 'ADMIN' | 'MEMBER';
}
