import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { PostsQueryDto } from './dto/posts-query.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { PostStatus } from './schemas/post.schema.js';

describe('PostsController', () => {
  let controller: PostsController;

  const mockPostsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: mockPostsService,
        },
      ],
    }).compile();

    controller = module.get<PostsController>(PostsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate create to PostsService', async () => {
    const dto: CreatePostDto = {
      title: 'A Complete Testing Guide',
      content:
        'This is a sufficiently long article used to test the controller create route.',
      authorId: '507f1f77bcf86cd799439011',
      status: PostStatus.DRAFT,
    };

    const expected = { _id: 'post-id', ...dto };
    mockPostsService.create.mockResolvedValue(expected);

    await expect(controller.create(dto)).resolves.toEqual(expected);
    expect(mockPostsService.create).toHaveBeenCalledWith(dto);
  });

  it('should delegate findAll to PostsService', async () => {
    const query = new PostsQueryDto();
    query.page = 2;
    query.limit = 5;

    const expected = {
      data: [],
      meta: {
        total: 0,
        page: 2,
        limit: 5,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };

    mockPostsService.findAll.mockResolvedValue(expected);

    await expect(controller.findAll(query)).resolves.toEqual(expected);
    expect(mockPostsService.findAll).toHaveBeenCalledWith(query);
  });

  it('should delegate findOne to PostsService', async () => {
    const expected = { _id: 'post-id' };
    mockPostsService.findOne.mockResolvedValue(expected);

    await expect(controller.findOne('post-id')).resolves.toEqual(expected);
    expect(mockPostsService.findOne).toHaveBeenCalledWith('post-id');
  });

  it('should delegate update to PostsService', async () => {
    const dto: UpdatePostDto = {
      title: 'Updated testing guide',
    };

    const expected = { _id: 'post-id', ...dto };
    mockPostsService.update.mockResolvedValue(expected);

    await expect(controller.update('post-id', dto)).resolves.toEqual(expected);
    expect(mockPostsService.update).toHaveBeenCalledWith('post-id', dto);
  });

  it('should delegate remove to PostsService', async () => {
    const expected = {
      message: 'Post deleted successfully',
      post: { _id: 'post-id' },
    };

    mockPostsService.remove.mockResolvedValue(expected);

    await expect(controller.remove('post-id')).resolves.toEqual(expected);
    expect(mockPostsService.remove).toHaveBeenCalledWith('post-id');
  });
});
