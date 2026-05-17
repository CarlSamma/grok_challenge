import { IsString, IsOptional } from 'class-validator';

export class CreateWorkspaceDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  theme?: 'reputational' | 'investigative' | 'compliance' | 'research';
}

export class UpdateWorkspaceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  theme?: 'reputational' | 'investigative' | 'compliance' | 'research';
}
