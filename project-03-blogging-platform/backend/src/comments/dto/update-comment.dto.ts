import {
  IsMongoId,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateCommentDto {
  @IsMongoId()
  authorId!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(2000)
  content!: string;
}
