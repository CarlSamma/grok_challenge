import { IsString, IsOptional } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  workspace_id: string;

  @IsOptional()
  @IsString()
  title?: string;
}

export class UpdateSessionDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  status?: 'active' | 'archived';
}
