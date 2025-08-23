import { ContentPostEntity } from '../entities/ContentPost';
import { PostStatus, SocialPlatform, AppError, CreateContentPostDto } from '@/shared/types';

export interface ContentRepository {
  createPost(post: CreateContentPostDto): Promise<ContentPostEntity>;
  updatePost(id: string, updates: Partial<ContentPostEntity>): Promise<ContentPostEntity>;
  deletePost(id: string): Promise<void>;
  getPost(id: string): Promise<ContentPostEntity | null>;
  getPosts(tenantId: string, filters?: PostFilters): Promise<ContentPostEntity[]>;
  schedulePost(id: string, scheduledAt: string): Promise<ContentPostEntity>;
  publishPost(id: string): Promise<ContentPostEntity>;
}

export interface PostFilters {
  status?: PostStatus;
  platforms?: SocialPlatform[];
  authorId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
}

export class ContentUseCase {
  constructor(private contentRepository: ContentRepository) {}

  async createPost(
    title: string,
    content: string,
    platforms: SocialPlatform[],
    tenantId: string,
    authorId: string,
    mediaUrls: string[] = []
  ): Promise<ContentPostEntity> {
    if (!title.trim()) {
      throw new AppError({
        code: 'MISSING_TITLE',
        message: 'Post title is required'
      });
    }

    if (!content.trim()) {
      throw new AppError({
        code: 'MISSING_CONTENT',
        message: 'Post content is required'
      });
    }

    if (platforms.length === 0) {
      throw new AppError({
        code: 'NO_PLATFORMS',
        message: 'At least one platform must be selected'
      });
    }

    // Validate content length for each platform
    for (const platform of platforms) {
      const limit = this.getCharacterLimitForPlatform(platform);
      if (content.length > limit) {
        throw new AppError({
          code: 'CONTENT_TOO_LONG',
          message: `Content exceeds character limit for ${platform} (${limit} characters)`
        });
      }
    }

    const postData: CreateContentPostDto = {
      title: title.trim(),
      content: content.trim(),
      mediaUrls,
      platforms,
      status: PostStatus.DRAFT,
      tenantId,
      authorId
    };

    try {
      return await this.contentRepository.createPost(postData);
    } catch (error) {
      throw new AppError({
        code: 'POST_CREATION_FAILED',
        message: 'Failed to create post. Please try again.'
      });
    }
  }

  async updatePost(
    id: string,
    updates: {
      title?: string;
      content?: string;
      platforms?: SocialPlatform[];
      mediaUrls?: string[];
    }
  ): Promise<ContentPostEntity> {
    if (!id) {
      throw new AppError({
        code: 'MISSING_POST_ID',
        message: 'Post ID is required'
      });
    }

    const existingPost = await this.contentRepository.getPost(id);
    if (!existingPost) {
      throw new AppError({
        code: 'POST_NOT_FOUND',
        message: 'Post not found'
      });
    }

    if (existingPost.isPublished) {
      throw new AppError({
        code: 'CANNOT_EDIT_PUBLISHED',
        message: 'Cannot edit published posts'
      });
    }

    // Validate updated content if provided
    if (updates.content && updates.platforms) {
      for (const platform of updates.platforms) {
        const limit = this.getCharacterLimitForPlatform(platform);
        if (updates.content.length > limit) {
          throw new AppError({
            code: 'CONTENT_TOO_LONG',
            message: `Content exceeds character limit for ${platform} (${limit} characters)`
          });
        }
      }
    }

    try {
      return await this.contentRepository.updatePost(id, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      throw new AppError({
        code: 'POST_UPDATE_FAILED',
        message: 'Failed to update post. Please try again.'
      });
    }
  }

  async schedulePost(id: string, scheduledAt: string): Promise<ContentPostEntity> {
    if (!id) {
      throw new AppError({
        code: 'MISSING_POST_ID',
        message: 'Post ID is required'
      });
    }

    const scheduledDate = new Date(scheduledAt);
    if (scheduledDate <= new Date()) {
      throw new AppError({
        code: 'INVALID_SCHEDULE_TIME',
        message: 'Scheduled time must be in the future'
      });
    }

    const post = await this.contentRepository.getPost(id);
    if (!post) {
      throw new AppError({
        code: 'POST_NOT_FOUND',
        message: 'Post not found'
      });
    }

    if (!post.canBeScheduled()) {
      throw new AppError({
        code: 'CANNOT_SCHEDULE',
        message: 'Post cannot be scheduled. Ensure it has content and platforms selected.'
      });
    }

    try {
      return await this.contentRepository.schedulePost(id, scheduledAt);
    } catch (error) {
      throw new AppError({
        code: 'SCHEDULE_FAILED',
        message: 'Failed to schedule post. Please try again.'
      });
    }
  }

  async publishPost(id: string): Promise<ContentPostEntity> {
    if (!id) {
      throw new AppError({
        code: 'MISSING_POST_ID',
        message: 'Post ID is required'
      });
    }

    const post = await this.contentRepository.getPost(id);
    if (!post) {
      throw new AppError({
        code: 'POST_NOT_FOUND',
        message: 'Post not found'
      });
    }

    if (!post.canBePublished()) {
      throw new AppError({
        code: 'CANNOT_PUBLISH',
        message: 'Post cannot be published. Ensure it has content and platforms selected.'
      });
    }

    try {
      return await this.contentRepository.publishPost(id);
    } catch (error) {
      throw new AppError({
        code: 'PUBLISH_FAILED',
        message: 'Failed to publish post. Please try again.'
      });
    }
  }

  async deletePost(id: string): Promise<void> {
    if (!id) {
      throw new AppError({
        code: 'MISSING_POST_ID',
        message: 'Post ID is required'
      });
    }

    const post = await this.contentRepository.getPost(id);
    if (!post) {
      throw new AppError({
        code: 'POST_NOT_FOUND',
        message: 'Post not found'
      });
    }

    if (post.isPublished) {
      throw new AppError({
        code: 'CANNOT_DELETE_PUBLISHED',
        message: 'Cannot delete published posts'
      });
    }

    try {
      await this.contentRepository.deletePost(id);
    } catch (error) {
      throw new AppError({
        code: 'DELETE_FAILED',
        message: 'Failed to delete post. Please try again.'
      });
    }
  }

  async getPosts(tenantId: string, filters?: PostFilters): Promise<ContentPostEntity[]> {
    if (!tenantId) {
      throw new AppError({
        code: 'MISSING_TENANT_ID',
        message: 'Tenant ID is required'
      });
    }

    try {
      return await this.contentRepository.getPosts(tenantId, filters);
    } catch (error) {
      throw new AppError({
        code: 'FETCH_POSTS_FAILED',
        message: 'Failed to fetch posts. Please try again.'
      });
    }
  }

  private getCharacterLimitForPlatform(platform: SocialPlatform): number {
    const limits = {
      [SocialPlatform.TWITTER]: 280,
      [SocialPlatform.FACEBOOK]: 63206,
      [SocialPlatform.INSTAGRAM]: 2200,
      [SocialPlatform.LINKEDIN]: 3000,
      [SocialPlatform.YOUTUBE]: 5000,
      [SocialPlatform.TIKTOK]: 2200
    };

    return limits[platform] || 280;
  }
}