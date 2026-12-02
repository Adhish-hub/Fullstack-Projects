import {
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCommentDto {
  @IsMongoId()
  authorId!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(2000)
  content!: string;

  @IsOptional()
  @IsMongoId()
  parentCommentId?: string;
}
