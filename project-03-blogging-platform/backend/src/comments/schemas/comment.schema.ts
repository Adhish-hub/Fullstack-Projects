import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

@Schema({ timestamps: true })
export class Comment {
  @Prop({
    type: Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  })
  post!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  author!: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 2000,
  })
  content!: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Comment',
    default: null,
    index: true,
  })
  parentComment!: Types.ObjectId | null;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'User' }],
    default: [],
  })
  likes!: Types.ObjectId[];

  createdAt!: Date;
  updatedAt!: Date;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

// Efficiently retrieve top-level comments for a post.
CommentSchema.index({
  post: 1,
  parentComment: 1,
  createdAt: -1,
});

// Efficiently retrieve replies to a particular comment.
CommentSchema.index({
  parentComment: 1,
  createdAt: 1,
});
