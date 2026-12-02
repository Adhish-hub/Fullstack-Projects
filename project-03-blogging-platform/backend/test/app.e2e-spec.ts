import type { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { AppController } from '../src/app.controller.js';
import { configureApp } from '../src/configure-app.js';
import { PostsController } from '../src/posts/posts.controller.js';
import { PostsService } from '../src/posts/posts.service.js';
import { UsersController } from '../src/users/users.controller.js';
import { UsersService } from '../src/users/users.service.js';

const USER_ID = '507f1f77bcf86cd799439011';
const POST_ID = '507f1f77bcf86cd799439022';

const mockUser = {
  _id: USER_ID,
  name: 'Test Author',
  email: 'author@example.com',
  bio: 'A test author',
  isActive: true,
};

const mockPost = {
  _id: POST_ID,
  title: 'A Complete Testing Guide',
  content:
    'This is a sufficiently long example article used to test the blogging platform HTTP endpoints.',
  author: mockUser,
  status: 'published',
  tags: ['testing', 'nestjs'],
  publishedAt: '2026-01-01T00:00:00.000Z',
};

describe('Blogging Platform API (e2e)', () => {
  let app: INestApplication;

  const mockUsersService = {
    create: vi.fn().mockResolvedValue(mockUser),
    findAll: vi.fn().mockResolvedValue({
      data: [mockUser],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }),
    findOne: vi.fn().mockResolvedValue(mockUser),
    update: vi.fn().mockResolvedValue({
      ...mockUser,
      name: 'Updated Author',
    }),
    remove: vi.fn().mockResolvedValue({
      message: 'User deleted successfully',
      user: mockUser,
    }),
  };

  const mockPostsService = {
    create: vi.fn().mockResolvedValue(mockPost),
    findAll: vi.fn().mockResolvedValue({
      data: [mockPost],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }),
    findOne: vi.fn().mockResolvedValue(mockPost),
    update: vi.fn().mockResolvedValue({
      ...mockPost,
      title: 'Updated testing guide',
    }),
    remove: vi.fn().mockResolvedValue({
      message: 'Post deleted successfully',
      post: mockPost,
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController, UsersController, PostsController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: PostsService,
          useValue: mockPostsService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Use the exact same CORS and ValidationPipe configuration as main.ts.
    configureApp(app);

    await app.init();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health', () => {
    it('GET /health should return API health information', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.service).toBe('blogging-platform-api');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('Users', () => {
    it('POST /users should create a user', async () => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .send({
          name: 'Test Author',
          email: 'author@example.com',
          bio: 'A test author',
        })
        .expect(201);

      expect(response.body.email).toBe('author@example.com');
      expect(mockUsersService.create).toHaveBeenCalled();
    });

    it('GET /users should return paginated users', async () => {
      const response = await request(app.getHttpServer())
        .get('/users?page=1&limit=10')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.meta.total).toBe(1);
      expect(mockUsersService.findAll).toHaveBeenCalled();
    });

    it('GET /users/:id should return one user', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${USER_ID}`)
        .expect(200);

      expect(response.body._id).toBe(USER_ID);
      expect(mockUsersService.findOne).toHaveBeenCalledWith(USER_ID);
    });

    it('PATCH /users/:id should update a user', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${USER_ID}`)
        .send({
          name: 'Updated Author',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Author');
      expect(mockUsersService.update).toHaveBeenCalledWith(
        USER_ID,
        expect.objectContaining({
          name: 'Updated Author',
        }),
      );
    });

    it('DELETE /users/:id should delete a user', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/users/${USER_ID}`)
        .expect(200);

      expect(response.body.message).toBe('User deleted successfully');
      expect(mockUsersService.remove).toHaveBeenCalledWith(USER_ID);
    });

    it('should reject invalid user data', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({
          name: '',
          email: 'not-an-email',
        })
        .expect(400);

      expect(mockUsersService.create).not.toHaveBeenCalled();
    });

    it('should reject unknown user properties', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({
          name: 'Test Author',
          email: 'author@example.com',
          isAdmin: true,
        })
        .expect(400);

      expect(mockUsersService.create).not.toHaveBeenCalled();
    });

    it('should reject invalid pagination values', async () => {
      await request(app.getHttpServer())
        .get('/users?page=0&limit=10')
        .expect(400);

      expect(mockUsersService.findAll).not.toHaveBeenCalled();
    });
  });

  describe('Posts', () => {
    const validPostBody = {
      title: 'A Complete Testing Guide',
      content:
        'This is a sufficiently long example article used to test the blogging platform HTTP endpoints.',
      authorId: USER_ID,
      status: 'published',
      tags: ['Testing', 'NestJS'],
    };

    it('POST /posts should create a post', async () => {
      const response = await request(app.getHttpServer())
        .post('/posts')
        .send(validPostBody)
        .expect(201);

      expect(response.body.title).toBe('A Complete Testing Guide');
      expect(mockPostsService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: validPostBody.title,
          authorId: USER_ID,
          status: 'published',
          tags: ['testing', 'nestjs'],
        }),
      );
    });

    it('GET /posts should return paginated posts', async () => {
      const response = await request(app.getHttpServer())
        .get('/posts?page=1&limit=10')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.meta.total).toBe(1);
      expect(mockPostsService.findAll).toHaveBeenCalled();
    });

    it('GET /posts/:id should return one post', async () => {
      const response = await request(app.getHttpServer())
        .get(`/posts/${POST_ID}`)
        .expect(200);

      expect(response.body._id).toBe(POST_ID);
      expect(mockPostsService.findOne).toHaveBeenCalledWith(POST_ID);
    });

    it('PATCH /posts/:id should update a post', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/posts/${POST_ID}`)
        .send({
          title: 'Updated testing guide',
        })
        .expect(200);

      expect(response.body.title).toBe('Updated testing guide');
      expect(mockPostsService.update).toHaveBeenCalledWith(
        POST_ID,
        expect.objectContaining({
          title: 'Updated testing guide',
        }),
      );
    });

    it('DELETE /posts/:id should delete a post', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/posts/${POST_ID}`)
        .expect(200);

      expect(response.body.message).toBe('Post deleted successfully');
      expect(mockPostsService.remove).toHaveBeenCalledWith(POST_ID);
    });

    it('should reject invalid post data', async () => {
      await request(app.getHttpServer())
        .post('/posts')
        .send({
          title: 'Bad',
          content: 'Too short',
          authorId: 'not-a-mongodb-id',
        })
        .expect(400);

      expect(mockPostsService.create).not.toHaveBeenCalled();
    });

    it('should reject unknown post properties', async () => {
      await request(app.getHttpServer())
        .post('/posts')
        .send({
          ...validPostBody,
          isFeatured: true,
        })
        .expect(400);

      expect(mockPostsService.create).not.toHaveBeenCalled();
    });

    it('should reject an authorId in post updates', async () => {
      await request(app.getHttpServer())
        .patch(`/posts/${POST_ID}`)
        .send({
          authorId: USER_ID,
        })
        .expect(400);

      expect(mockPostsService.update).not.toHaveBeenCalled();
    });

    it('should reject invalid post pagination values', async () => {
      await request(app.getHttpServer())
        .get('/posts?page=0&limit=10')
        .expect(400);

      expect(mockPostsService.findAll).not.toHaveBeenCalled();
    });

    it('should reject a limit greater than 100', async () => {
      await request(app.getHttpServer())
        .get('/posts?page=1&limit=101')
        .expect(400);

      expect(mockPostsService.findAll).not.toHaveBeenCalled();
    });
  });
});
