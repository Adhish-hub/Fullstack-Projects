import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CommentsService } from './comments.service.js';

import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { CommentAuthorDto } from './dto/comment-author.dto.js';
import { CommentsQueryDto } from './dto/comments-query.dto.js';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  // POST /posts/:postId/comments
  @Post('posts/:postId/comments')
  create(@Param('postId') postId: string, @Body() dto: CreateCommentDto) {
    return this.commentsService.create(postId, dto);
  }

  // GET /posts/:postId/comments?page=1&limit=10
  @Get('posts/:postId/comments')
  findByPost(
    @Param('postId') postId: string,
    @Query() query: CommentsQueryDto,
  ) {
    return this.commentsService.findByPost(postId, query);
  }

  // GET /comments/:commentId/replies?page=1&limit=10
  @Get('comments/:commentId/replies')
  findReplies(
    @Param('commentId') commentId: string,
    @Query() query: CommentsQueryDto,
  ) {
    return this.commentsService.findReplies(commentId, query);
  }

  // PATCH /comments/:commentId
  @Patch('comments/:commentId')
  update(@Param('commentId') commentId: string, @Body() dto: UpdateCommentDto) {
    return this.commentsService.update(commentId, dto);
  }

  // DELETE /comments/:commentId
  @Delete('comments/:commentId')
  remove(@Param('commentId') commentId: string, @Body() dto: CommentAuthorDto) {
    return this.commentsService.remove(commentId, dto);
  }

  // POST /comments/:commentId/likes
  @Post('comments/:commentId/likes')
  like(@Param('commentId') commentId: string, @Body() dto: CommentAuthorDto) {
    return this.commentsService.like(commentId, dto);
  }

  // DELETE /comments/:commentId/likes
  @Delete('comments/:commentId/likes')
  unlike(@Param('commentId') commentId: string, @Body() dto: CommentAuthorDto) {
    return this.commentsService.unlike(commentId, dto);
  }
}
