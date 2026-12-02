import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Comment } from './schemas/comment.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { Post } from '../posts/schemas/post.schema.js';

import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { CommentAuthorDto } from './dto/comment-author.dto.js';
import { CommentsQueryDto } from './dto/comments-query.dto.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<Comment>,

    @InjectModel(User.name)
    private readonly userModel: Model<User>,

    @InjectModel(Post.name)
    private readonly postModel: Model<Post>,
  ) {}

  private validateObjectId(id: string, fieldName: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`${fieldName} is not a valid MongoDB ID`);
    }
  }

  private async findCommentOrFail(commentId: string) {
    this.validateObjectId(commentId, 'commentId');

    const comment = await this.commentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  private async findUserOrFail(userId: string) {
    this.validateObjectId(userId, 'userId');

    const user = await this.userModel.findById(userId);

    if (!user || !user.isActive) {
      throw new NotFoundException('Active user not found');
    }

    return user;
  }

  private async findPublishedPostOrFail(postId: string) {
    this.validateObjectId(postId, 'postId');

    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.status !== 'published') {
      throw new BadRequestException(
        'Comments are allowed only on published posts',
      );
    }

    return post;
  }

  private async formatComment(comment: any) {
    const plainComment =
      typeof comment.toObject === 'function' ? comment.toObject() : comment;

    const likes = plainComment.likes ?? [];

    const repliesCount = await this.commentModel.countDocuments({
      parentComment: plainComment._id,
    });

    // Do not expose the complete list of user IDs who liked the comment.
    const { likes: _likes, ...publicComment } = plainComment;

    return {
      ...publicComment,
      likesCount: likes.length,
      repliesCount,
    };
  }

  private async formatComments(comments: any[]) {
    return Promise.all(comments.map((comment) => this.formatComment(comment)));
  }

  // --------------------------------------------------
  // CREATE COMMENT OR REPLY
  // --------------------------------------------------

  async create(postId: string, dto: CreateCommentDto) {
    await this.findPublishedPostOrFail(postId);

    const user = await this.findUserOrFail(dto.authorId);

    let parentCommentId: Types.ObjectId | null = null;

    if (dto.parentCommentId) {
      const parent = await this.findCommentOrFail(dto.parentCommentId);

      if (parent.post.toString() !== postId) {
        throw new BadRequestException(
          'Parent comment does not belong to this post',
        );
      }

      parentCommentId = parent._id;
    }

    const comment = await this.commentModel.create({
      post: new Types.ObjectId(postId),
      author: user._id,
      content: dto.content.trim(),
      parentComment: parentCommentId,
      likes: [],
    });

    const populatedComment = await this.commentModel
      .findById(comment._id)
      .populate('author', 'name email avatarUrl');

    return this.formatComment(populatedComment);
  }

  // --------------------------------------------------
  // GET TOP-LEVEL COMMENTS
  // --------------------------------------------------

  async findByPost(postId: string, query: CommentsQueryDto) {
    await this.findPublishedPostOrFail(postId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter = {
      post: new Types.ObjectId(postId),
      parentComment: null,
    };

    const [comments, total] = await Promise.all([
      this.commentModel
        .find(filter)
        .populate('author', 'name email avatarUrl')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      this.commentModel.countDocuments(filter),
    ]);

    return {
      data: await this.formatComments(comments),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // --------------------------------------------------
  // GET REPLIES TO A COMMENT
  // --------------------------------------------------

  async findReplies(commentId: string, query: CommentsQueryDto) {
    const parent = await this.findCommentOrFail(commentId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter = {
      parentComment: parent._id,
    };

    const [replies, total] = await Promise.all([
      this.commentModel
        .find(filter)
        .populate('author', 'name email avatarUrl')
        .sort({ createdAt: 1, _id: 1 })
        .skip(skip)
        .limit(limit),

      this.commentModel.countDocuments(filter),
    ]);

    return {
      data: await this.formatComments(replies),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // --------------------------------------------------
  // UPDATE COMMENT
  // --------------------------------------------------

  async update(commentId: string, dto: UpdateCommentDto) {
    const comment = await this.findCommentOrFail(commentId);

    if (comment.author.toString() !== dto.authorId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    comment.content = dto.content.trim();

    await comment.save();

    const updatedComment = await this.commentModel
      .findById(comment._id)
      .populate('author', 'name email avatarUrl');

    return this.formatComment(updatedComment);
  }

  // --------------------------------------------------
  // DELETE COMMENT AND ALL ITS DESCENDANTS
  // --------------------------------------------------

  async remove(commentId: string, dto: CommentAuthorDto) {
    const comment = await this.findCommentOrFail(commentId);

    if (comment.author.toString() !== dto.authorId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    // Start with the comment being deleted.
    let idsToDelete: Types.ObjectId[] = [comment._id];

    // Keep discovering child comments until no descendants remain.
    let currentParentIds = [comment._id];

    while (currentParentIds.length > 0) {
      const children = await this.commentModel
        .find({
          parentComment: { $in: currentParentIds },
        })
        .select('_id')
        .lean();

      const childIds = children.map((child) => child._id as Types.ObjectId);

      idsToDelete = [...idsToDelete, ...childIds];
      currentParentIds = childIds;
    }

    await this.commentModel.deleteMany({
      _id: { $in: idsToDelete },
    });

    return {
      message: 'Comment and its replies deleted successfully',
      deletedCount: idsToDelete.length,
    };
  }

  // --------------------------------------------------
  // LIKE COMMENT
  // --------------------------------------------------

  async like(commentId: string, dto: CommentAuthorDto) {
    const comment = await this.findCommentOrFail(commentId);

    await this.findUserOrFail(dto.authorId);

    const result = await this.commentModel.updateOne(
      { _id: comment._id },
      {
        $addToSet: {
          likes: new Types.ObjectId(dto.authorId),
        },
      },
    );

    if (result.modifiedCount === 0) {
      throw new ConflictException('You have already liked this comment');
    }

    const updatedComment = await this.findCommentOrFail(commentId);

    return {
      message: 'Comment liked successfully',
      likesCount: updatedComment.likes.length,
    };
  }

  // --------------------------------------------------
  // UNLIKE COMMENT
  // --------------------------------------------------

  async unlike(commentId: string, dto: CommentAuthorDto) {
    const comment = await this.findCommentOrFail(commentId);

    await this.findUserOrFail(dto.authorId);

    const result = await this.commentModel.updateOne(
      { _id: comment._id },
      {
        $pull: {
          likes: new Types.ObjectId(dto.authorId),
        },
      },
    );

    if (result.modifiedCount === 0) {
      throw new BadRequestException('You have not liked this comment');
    }

    const updatedComment = await this.findCommentOrFail(commentId);

    return {
      message: 'Comment unliked successfully',
      likesCount: updatedComment.likes.length,
    };
  }
}
