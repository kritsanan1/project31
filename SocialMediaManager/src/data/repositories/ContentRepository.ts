import { ContentRepository, PostFilters } from '@/core/usecases/ContentUseCase';
import { ContentPostEntity } from '@/core/entities/ContentPost';
import SupabaseService from '@/data/services/SupabaseService';
import { CreateContentPostDto } from '@/shared/types';

export class ContentRepositoryImpl implements ContentRepository {
  private supabaseService: SupabaseService;

  constructor() {
    this.supabaseService = SupabaseService.getInstance();
  }

  async createPost(post: CreateContentPostDto): Promise<ContentPostEntity> {
    return await this.supabaseService.createPost(post);
  }

  async updatePost(id: string, updates: Partial<ContentPostEntity>): Promise<ContentPostEntity> {
    return await this.supabaseService.updatePost(id, updates);
  }

  async deletePost(id: string): Promise<void> {
    await this.supabaseService.deletePost(id);
  }

  async getPost(id: string): Promise<ContentPostEntity | null> {
    return await this.supabaseService.getPost(id);
  }

  async getPosts(tenantId: string, filters?: PostFilters): Promise<ContentPostEntity[]> {
    return await this.supabaseService.getPosts(tenantId, filters);
  }

  async schedulePost(id: string, scheduledAt: string): Promise<ContentPostEntity> {
    return await this.supabaseService.updatePost(id, {
      status: 'scheduled' as any,
      scheduledAt,
      updatedAt: new Date().toISOString()
    });
  }

  async publishPost(id: string): Promise<ContentPostEntity> {
    return await this.supabaseService.updatePost(id, {
      status: 'published' as any,
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
}