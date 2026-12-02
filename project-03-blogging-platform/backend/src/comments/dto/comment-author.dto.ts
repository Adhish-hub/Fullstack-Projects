import { IsMongoId } from 'class-validator';

export class CommentAuthorDto {
  @IsMongoId()
  authorId!: string;
}
