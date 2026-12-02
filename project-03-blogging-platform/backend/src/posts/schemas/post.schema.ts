import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

import { User } from '../../users/schemas/user.schema.js';

export type PostDocument = HydratedDocument<Post>;

export enum PostStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

@Schema({
  timestamps: true,
  versionKey: false,
})
export class Post {
  @Prop({
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 160,
  })
  title!: string;

  @Prop({
    required: true,
    trim: true,
    minlength: 50,
    maxlength: 20000,
  })
  content!: string;

  @Prop({
    default: '',
    trim: true,
    maxlength: 300,
  })
  excerpt!: string;

  @Prop({
    trim: true,
  })
  coverImageUrl?: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  author!: Types.ObjectId;

  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    default: 'general',
    maxlength: 50,
  })
  category!: string;

  @Prop({
    type: String,
    enum: PostStatus,
    default: PostStatus.DRAFT,
  })
  status!: PostStatus;

  @Prop({
    type: [String],
    default: [],
  })
  tags!: string[];

  @Prop({
    type: Date,
    default: null,
  })
  publishedAt?: Date | null;
}

export const PostSchema = SchemaFactory.createForClass(Post);

// Indexes for common filtering and sorting operations.
PostSchema.index({ status: 1, createdAt: -1 });
PostSchema.index({ category: 1, status: 1, createdAt: -1 });
PostSchema.index({ tags: 1, status: 1, createdAt: -1 });
