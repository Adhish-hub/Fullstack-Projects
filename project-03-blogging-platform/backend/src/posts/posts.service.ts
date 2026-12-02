import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model, Types } from 'mongoose';

import { UsersService } from '../users/users.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { PostsQueryDto, PostSortBy } from './dto/posts-query.dto.js';
import { Post, PostStatus } from './schemas/post.schema.js';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name)
    private readonly postModel: Model<Post>,

    private readonly usersService: UsersService,
  ) {}

  async create(createPostDto: CreatePostDto) {
    const author = await this.usersService.findOne(createPostDto.authorId);

    if (!author.isActive) {
      throw new BadRequestException('Inactive users cannot create posts');
    }

    const status = createPostDto.status ?? PostStatus.DRAFT;

    const post = await this.postModel.create({
      title: createPostDto.title,
      content: createPostDto.content,
      author: author._id,
      excerpt: createPostDto.excerpt,
      coverImageUrl: createPostDto.coverImageUrl,
      category: createPostDto.category ?? 'general',
      tags: createPostDto.tags ?? [],
      status,
      publishedAt: status === PostStatus.PUBLISHED ? new Date() : null,
    });

    return this.postModel
      .findById(post._id)
      .populate('author', 'name email avatarUrl')
      .exec();
  }

  async findAll(query: PostsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter: QueryFilter<Post> = {
      status: query.status ?? PostStatus.PUBLISHED,
    };

    // 1. Filter by author.
    if (query.authorId) {
      await this.usersService.findOne(query.authorId);
      filter.author = new Types.ObjectId(query.authorId);
    }

    // 2. Search across title, excerpt, content, and tags.
    if (query.search) {
      const escapedSearch = this.escapeRegex(query.search);
      const searchRegex = new RegExp(escapedSearch, 'i');

      filter.$or = [
        { title: searchRegex },
        { excerpt: searchRegex },
        { content: searchRegex },
        { tags: searchRegex },
      ];
    }

    // 3. Filter by category.
    if (query.category) {
      filter.category = query.category;
    }

    // 4. Filter by tag.
    if (query.tag) {
      filter.tags = query.tag;
    }

    // 5. Filter by publication date.
    if (query.startDate || query.endDate) {
      const publishedAtFilter: {
        $gte?: Date;
        $lt?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        const startDate = new Date(query.startDate);

        if (Number.isNaN(startDate.getTime())) {
          throw new BadRequestException('Invalid startDate');
        }

        publishedAtFilter.$gte = startDate;
      }

      if (query.endDate) {
        const endDate = new Date(query.endDate);

        if (Number.isNaN(endDate.getTime())) {
          throw new BadRequestException('Invalid endDate');
        }

        // A date-only end value includes the entire day.
        if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate)) {
          endDate.setUTCDate(endDate.getUTCDate() + 1);
          publishedAtFilter.$lt = endDate;
        } else {
          publishedAtFilter.$lte = endDate;
        }
      }

      if (
        publishedAtFilter.$gte &&
        (publishedAtFilter.$lt || publishedAtFilter.$lte)
      ) {
        const end = publishedAtFilter.$lt ?? publishedAtFilter.$lte!;

        if (publishedAtFilter.$gte > end) {
          throw new BadRequestException(
            'startDate cannot be later than endDate',
          );
        }
      }

      filter.publishedAt = publishedAtFilter;
    }

    // 6. Determine sorting.
    const sortOptions: Record<PostSortBy, Record<string, 1 | -1>> = {
      [PostSortBy.NEWEST]: {
        createdAt: -1,
        _id: -1,
      },
      [PostSortBy.OLDEST]: {
        createdAt: 1,
        _id: 1,
      },
      [PostSortBy.TITLE_ASC]: {
        title: 1,
        _id: 1,
      },
      [PostSortBy.TITLE_DESC]: {
        title: -1,
        _id: -1,
      },
    };

    const sort = sortOptions[query.sortBy ?? PostSortBy.NEWEST];

    // 7. Execute database queries.
    const [posts, total] = await Promise.all([
      this.postModel
        .find(filter)
        .populate('author', 'name email avatarUrl')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),

      this.postModel.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: posts,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1 && total > 0,
      },
    };
  }

  async findOne(id: string) {
    this.validateObjectId(id);

    const post = await this.postModel
      .findById(id)
      .populate('author', 'name email avatarUrl')
      .exec();

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async update(id: string, updatePostDto: UpdatePostDto) {
    this.validateObjectId(id);

    const existingPost = await this.postModel.findById(id).exec();

    if (!existingPost) {
      throw new NotFoundException('Post not found');
    }

    const updateData: Partial<Post> = {
      ...updatePostDto,
    };

    if (updatePostDto.status === PostStatus.PUBLISHED) {
      updateData.publishedAt = existingPost.publishedAt ?? new Date();
    }

    if (updatePostDto.status === PostStatus.DRAFT) {
      updateData.publishedAt = null;
    }

    const updatedPost = await this.postModel
      .findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      })
      .populate('author', 'name email avatarUrl')
      .exec();

    if (!updatedPost) {
      throw new NotFoundException('Post not found');
    }

    return updatedPost;
  }

  async remove(id: string) {
    this.validateObjectId(id);

    const deletedPost = await this.postModel
      .findByIdAndDelete(id)
      .populate('author', 'name email avatarUrl')
      .exec();

    if (!deletedPost) {
      throw new NotFoundException('Post not found');
    }

    return {
      message: 'Post deleted successfully',
      post: deletedPost,
    };
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private validateObjectId(id: string): void {
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      throw new BadRequestException('Invalid post ID');
    }
  }
}
