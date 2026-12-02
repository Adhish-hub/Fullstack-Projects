import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { UsersService } from '../users/users.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { PostsQueryDto } from './dto/posts-query.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { Post, PostStatus } from './schemas/post.schema.js';
import { PostsService } from './posts.service.js';

const AUTHOR_ID = '507f1f77bcf86cd799439011';
const POST_ID = '507f1f77bcf86cd799439022';

const mockAuthor = {
  _id: new Types.ObjectId(AUTHOR_ID),
  name: 'Test Author',
  email: 'author@example.com',
  isActive: true,
};

const mockPost = {
  _id: new Types.ObjectId(POST_ID),
  title: 'A Complete Testing Guide',
  content:
    'This is a sufficiently long example article used to test the blogging platform post service.',
  author: mockAuthor._id,
  status: PostStatus.PUBLISHED,
  tags: ['testing', 'nestjs'],
  publishedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function createPopulateQuery(result: unknown) {
  return {
    populate: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(result),
  };
}

function createFindQuery(result: unknown) {
  return {
    populate: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(result),
  };
}

describe('PostsService', () => {
  let service: PostsService;

  const mockPostModel = {
    create: vi.fn(),
    findById: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  };

  const mockUsersService = {
    findOne: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: getModelToken(Post.name),
          useValue: mockPostModel,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  describe('create', () => {
    const createPostDto: CreatePostDto = {
      title: 'A Complete Testing Guide',
      content:
        'This is a sufficiently long example article used to test the blogging platform post service.',
      authorId: AUTHOR_ID,
      tags: ['testing', 'nestjs'],
    };

    it('should create a draft post by default and populate its author', async () => {
      mockUsersService.findOne.mockResolvedValue(mockAuthor);
      mockPostModel.create.mockResolvedValue({ _id: POST_ID });

      const query = createPopulateQuery(mockPost);
      mockPostModel.findById.mockReturnValue(query);

      const result = await service.create(createPostDto);

      expect(mockUsersService.findOne).toHaveBeenCalledWith(AUTHOR_ID);

      expect(mockPostModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: createPostDto.title,
          content: createPostDto.content,
          author: mockAuthor._id,
          status: PostStatus.DRAFT,
          publishedAt: null,
          tags: createPostDto.tags,
        }),
      );

      expect(mockPostModel.findById).toHaveBeenCalledWith(POST_ID);
      expect(query.populate).toHaveBeenCalledWith(
        'author',
        'name email avatarUrl',
      );
      expect(result).toEqual(mockPost);
    });

    it('should create a published post with a publication date', async () => {
      mockUsersService.findOne.mockResolvedValue(mockAuthor);
      mockPostModel.create.mockResolvedValue({ _id: POST_ID });

      const query = createPopulateQuery(mockPost);
      mockPostModel.findById.mockReturnValue(query);

      await service.create({
        ...createPostDto,
        status: PostStatus.PUBLISHED,
      });

      const createArgument = mockPostModel.create.mock.calls[0][0];

      expect(createArgument.status).toBe(PostStatus.PUBLISHED);
      expect(createArgument.publishedAt).toBeInstanceOf(Date);
    });

    it('should reject an inactive author', async () => {
      mockUsersService.findOne.mockResolvedValue({
        ...mockAuthor,
        isActive: false,
      });

      await expect(service.create(createPostDto)).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(mockPostModel.create).not.toHaveBeenCalled();
    });

    it('should propagate an error when the author does not exist', async () => {
      mockUsersService.findOne.mockRejectedValue(
        new NotFoundException('User not found'),
      );

      await expect(service.create(createPostDto)).rejects.toThrow(
        'User not found',
      );

      expect(mockPostModel.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return published posts by default with pagination metadata', async () => {
      const query = new PostsQueryDto();
      query.page = 2;
      query.limit = 5;

      const findQuery = createFindQuery([mockPost]);
      const countQuery = {
        exec: vi.fn().mockResolvedValue(11),
      };

      mockPostModel.find.mockReturnValue(findQuery);
      mockPostModel.countDocuments.mockReturnValue(countQuery);

      const result = await service.findAll(query);

      expect(mockPostModel.find).toHaveBeenCalledWith({
        status: PostStatus.PUBLISHED,
      });

      expect(findQuery.sort).toHaveBeenCalledWith({
        createdAt: -1,
        _id: -1,
      });
      expect(findQuery.skip).toHaveBeenCalledWith(5);
      expect(findQuery.limit).toHaveBeenCalledWith(5);

      expect(result).toEqual({
        data: [mockPost],
        meta: {
          total: 11,
          page: 2,
          limit: 5,
          totalPages: 3,
          hasNextPage: true,
          hasPreviousPage: true,
        },
      });
    });

    it('should filter posts by status', async () => {
      const query = new PostsQueryDto();
      query.status = PostStatus.DRAFT;

      mockPostModel.find.mockReturnValue(createFindQuery([]));
      mockPostModel.countDocuments.mockReturnValue({
        exec: vi.fn().mockResolvedValue(0),
      });

      await service.findAll(query);

      expect(mockPostModel.find).toHaveBeenCalledWith({
        status: PostStatus.DRAFT,
      });
    });

    it('should filter posts by author', async () => {
      const query = new PostsQueryDto();
      query.authorId = AUTHOR_ID;

      mockUsersService.findOne.mockResolvedValue(mockAuthor);
      mockPostModel.find.mockReturnValue(createFindQuery([mockPost]));
      mockPostModel.countDocuments.mockReturnValue({
        exec: vi.fn().mockResolvedValue(1),
      });

      await service.findAll(query);

      expect(mockUsersService.findOne).toHaveBeenCalledWith(AUTHOR_ID);
      expect(mockPostModel.find).toHaveBeenCalledWith({
        status: PostStatus.PUBLISHED,
        author: new Types.ObjectId(AUTHOR_ID),
      });
    });

    it('should return empty data when no posts match', async () => {
      mockPostModel.find.mockReturnValue(createFindQuery([]));
      mockPostModel.countDocuments.mockReturnValue({
        exec: vi.fn().mockResolvedValue(0),
      });

      const result = await service.findAll(new PostsQueryDto());

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPreviousPage).toBe(false);
    });

    it('should reject an unknown author', async () => {
      const query = new PostsQueryDto();
      query.authorId = AUTHOR_ID;

      mockUsersService.findOne.mockRejectedValue(
        new NotFoundException('User not found'),
      );

      await expect(service.findAll(query)).rejects.toThrow('User not found');
      expect(mockPostModel.find).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a post and populate its author', async () => {
      const query = createPopulateQuery(mockPost);
      mockPostModel.findById.mockReturnValue(query);

      const result = await service.findOne(POST_ID);

      expect(mockPostModel.findById).toHaveBeenCalledWith(POST_ID);
      expect(query.populate).toHaveBeenCalledWith(
        'author',
        'name email avatarUrl',
      );
      expect(result).toEqual(mockPost);
    });

    it('should reject a malformed post ID', async () => {
      await expect(service.findOne('invalid-id')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(mockPostModel.findById).not.toHaveBeenCalled();
    });

    it('should throw when the post does not exist', async () => {
      mockPostModel.findById.mockReturnValue(createPopulateQuery(null));

      await expect(service.findOne(POST_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update post fields and populate the author', async () => {
      const existingQuery = {
        exec: vi.fn().mockResolvedValue(mockPost),
      };
      mockPostModel.findById.mockReturnValue(existingQuery);

      const updatedPost = {
        ...mockPost,
        title: 'Updated Testing Guide',
      };
      const updateQuery = createPopulateQuery(updatedPost);
      mockPostModel.findByIdAndUpdate.mockReturnValue(updateQuery);

      const dto: UpdatePostDto = {
        title: 'Updated Testing Guide',
      };

      const result = await service.update(POST_ID, dto);

      expect(mockPostModel.findByIdAndUpdate).toHaveBeenCalledWith(
        POST_ID,
        dto,
        {
          new: true,
          runValidators: true,
        },
      );
      expect(result).toEqual(updatedPost);
    });

    it('should set publishedAt when publishing a draft', async () => {
      const draftPost = {
        ...mockPost,
        status: PostStatus.DRAFT,
        publishedAt: null,
      };

      mockPostModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(draftPost),
      });
      mockPostModel.findByIdAndUpdate.mockReturnValue(
        createPopulateQuery(mockPost),
      );

      await service.update(POST_ID, {
        status: PostStatus.PUBLISHED,
      });

      const updateArgument = mockPostModel.findByIdAndUpdate.mock.calls[0][1];

      expect(updateArgument.status).toBe(PostStatus.PUBLISHED);
      expect(updateArgument.publishedAt).toBeInstanceOf(Date);
    });

    it('should preserve the original publication date when updating a published post', async () => {
      const originalDate = new Date('2025-06-01T00:00:00.000Z');
      const publishedPost = {
        ...mockPost,
        status: PostStatus.PUBLISHED,
        publishedAt: originalDate,
      };

      mockPostModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(publishedPost),
      });
      mockPostModel.findByIdAndUpdate.mockReturnValue(
        createPopulateQuery(publishedPost),
      );

      await service.update(POST_ID, {
        status: PostStatus.PUBLISHED,
      });

      const updateArgument = mockPostModel.findByIdAndUpdate.mock.calls[0][1];

      expect(updateArgument.publishedAt).toBe(originalDate);
    });

    it('should clear publishedAt when converting a post to draft', async () => {
      mockPostModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(mockPost),
      });
      mockPostModel.findByIdAndUpdate.mockReturnValue(
        createPopulateQuery({
          ...mockPost,
          status: PostStatus.DRAFT,
          publishedAt: null,
        }),
      );

      await service.update(POST_ID, {
        status: PostStatus.DRAFT,
      });

      const updateArgument = mockPostModel.findByIdAndUpdate.mock.calls[0][1];

      expect(updateArgument.status).toBe(PostStatus.DRAFT);
      expect(updateArgument.publishedAt).toBeNull();
    });

    it('should reject a malformed post ID', async () => {
      await expect(
        service.update('bad-id', { title: 'Updated title' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should throw when the post does not exist', async () => {
      mockPostModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(
        service.update(POST_ID, { title: 'Updated title' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a post and return a success message', async () => {
      const query = createPopulateQuery(mockPost);
      mockPostModel.findByIdAndDelete.mockReturnValue(query);

      const result = await service.remove(POST_ID);

      expect(mockPostModel.findByIdAndDelete).toHaveBeenCalledWith(POST_ID);
      expect(query.populate).toHaveBeenCalledWith(
        'author',
        'name email avatarUrl',
      );
      expect(result).toEqual({
        message: 'Post deleted successfully',
        post: mockPost,
      });
    });

    it('should reject a malformed post ID', async () => {
      await expect(service.remove('bad-id')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(mockPostModel.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it('should throw when the post does not exist', async () => {
      mockPostModel.findByIdAndDelete.mockReturnValue(
        createPopulateQuery(null),
      );

      await expect(service.remove(POST_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
