import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { API_ENDPOINTS, STORAGE_KEYS } from '@/constants';
import { UserEntity } from '@/core/entities/User';
import { ContentPostEntity } from '@/core/entities/ContentPost';
import { UserRole, PostStatus, SocialPlatform, AppError } from '@/types';

class SupabaseService {
  private client: SupabaseClient;
  private static instance: SupabaseService;

  private constructor() {
    this.client = createClient(
      API_ENDPOINTS.SUPABASE_URL,
      API_ENDPOINTS.SUPABASE_ANON_KEY,
      {
        auth: {
          storage: {
            getItem: async (key: string) => {
              return await SecureStore.getItemAsync(key);
            },
            setItem: async (key: string, value: string) => {
              await SecureStore.setItemAsync(key, value);
            },
            removeItem: async (key: string) => {
              await SecureStore.deleteItemAsync(key);
            }
          },
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false
        }
      }
    );
  }

  static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService();
    }
    return SupabaseService.instance;
  }

  // Auth methods
  async signIn(email: string, password: string): Promise<{ user: UserEntity; token: string }> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new AppError({
        code: 'SIGN_IN_FAILED',
        message: error.message
      });
    }

    if (!data.user || !data.session) {
      throw new AppError({
        code: 'SIGN_IN_FAILED',
        message: 'Invalid response from authentication service'
      });
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await this.client
      .from('user_profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      throw new AppError({
        code: 'PROFILE_FETCH_FAILED',
        message: 'Failed to fetch user profile'
      });
    }

    const user = new UserEntity(
      profile.id,
      profile.email,
      profile.first_name,
      profile.last_name,
      profile.tenant_id,
      profile.role as UserRole,
      profile.avatar,
      profile.created_at,
      profile.updated_at
    );

    return {
      user,
      token: data.session.access_token
    };
  }

  async signUp(
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<{ user: UserEntity; token: string }> {
    const { data, error } = await this.client.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName
        }
      }
    });

    if (error) {
      throw new AppError({
        code: 'SIGN_UP_FAILED',
        message: error.message
      });
    }

    if (!data.user || !data.session) {
      throw new AppError({
        code: 'SIGN_UP_FAILED',
        message: 'Invalid response from authentication service'
      });
    }

    // Create user profile
    const { data: profile, error: profileError } = await this.client
      .from('user_profiles')
      .insert({
        id: data.user.id,
        email,
        first_name: firstName,
        last_name: lastName,
        role: UserRole.EDITOR,
        tenant_id: data.user.id // For now, user creates their own tenant
      })
      .select()
      .single();

    if (profileError) {
      throw new AppError({
        code: 'PROFILE_CREATION_FAILED',
        message: 'Failed to create user profile'
      });
    }

    const user = new UserEntity(
      profile.id,
      profile.email,
      profile.first_name,
      profile.last_name,
      profile.tenant_id,
      profile.role as UserRole,
      profile.avatar,
      profile.created_at,
      profile.updated_at
    );

    return {
      user,
      token: data.session.access_token
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) {
      throw new AppError({
        code: 'SIGN_OUT_FAILED',
        message: error.message
      });
    }
  }

  async getCurrentUser(): Promise<UserEntity | null> {
    const { data: { user } } = await this.client.auth.getUser();
    
    if (!user) return null;

    const { data: profile, error } = await this.client
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error || !profile) return null;

    return new UserEntity(
      profile.id,
      profile.email,
      profile.first_name,
      profile.last_name,
      profile.tenant_id,
      profile.role as UserRole,
      profile.avatar,
      profile.created_at,
      profile.updated_at
    );
  }

  async refreshToken(): Promise<string> {
    const { data, error } = await this.client.auth.refreshSession();
    
    if (error || !data.session) {
      throw new AppError({
        code: 'TOKEN_REFRESH_FAILED',
        message: 'Failed to refresh authentication token'
      });
    }

    return data.session.access_token;
  }

  async resetPassword(email: string): Promise<void> {
    const { error } = await this.client.auth.resetPasswordForEmail(email);
    
    if (error) {
      throw new AppError({
        code: 'PASSWORD_RESET_FAILED',
        message: error.message
      });
    }
  }

  // Content methods
  async createPost(postData: Omit<ContentPostEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ContentPostEntity> {
    const { data, error } = await this.client
      .from('content_posts')
      .insert({
        title: postData.title,
        content: postData.content,
        media_urls: postData.mediaUrls,
        platforms: postData.platforms,
        status: postData.status,
        tenant_id: postData.tenantId,
        author_id: postData.authorId,
        scheduled_at: postData.scheduledAt,
        published_at: postData.publishedAt
      })
      .select()
      .single();

    if (error) {
      throw new AppError({
        code: 'POST_CREATION_FAILED',
        message: error.message
      });
    }

    return this.mapToContentPostEntity(data);
  }

  async updatePost(id: string, updates: Partial<ContentPostEntity>): Promise<ContentPostEntity> {
    const updateData: Record<string, unknown> = {};
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.content !== undefined) updateData.content = updates.content;
    if (updates.mediaUrls !== undefined) updateData.media_urls = updates.mediaUrls;
    if (updates.platforms !== undefined) updateData.platforms = updates.platforms;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.scheduledAt !== undefined) updateData.scheduled_at = updates.scheduledAt;
    if (updates.publishedAt !== undefined) updateData.published_at = updates.publishedAt;
    
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await this.client
      .from('content_posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new AppError({
        code: 'POST_UPDATE_FAILED',
        message: error.message
      });
    }

    return this.mapToContentPostEntity(data);
  }

  async deletePost(id: string): Promise<void> {
    const { error } = await this.client
      .from('content_posts')
      .delete()
      .eq('id', id);

    if (error) {
      throw new AppError({
        code: 'POST_DELETE_FAILED',
        message: error.message
      });
    }
  }

  async getPost(id: string): Promise<ContentPostEntity | null> {
    const { data, error } = await this.client
      .from('content_posts')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;

    return this.mapToContentPostEntity(data);
  }

  async getPosts(tenantId: string, filters?: {
    status?: PostStatus;
    platforms?: SocialPlatform[];
    authorId?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
  }): Promise<ContentPostEntity[]> {
    let query = this.client
      .from('content_posts')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.authorId) {
      query = query.eq('author_id', filters.authorId);
    }

    if (filters?.dateFrom) {
      query = query.gte('created_at', filters.dateFrom);
    }

    if (filters?.dateTo) {
      query = query.lte('created_at', filters.dateTo);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, (filters.offset + (filters.limit || 10)) - 1);
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError({
        code: 'POSTS_FETCH_FAILED',
        message: error.message
      });
    }

    return data.map(this.mapToContentPostEntity);
  }

  // File upload
  async uploadFile(file: File | Blob, path: string): Promise<string> {
    const { data, error } = await this.client.storage
      .from('content-assets')
      .upload(path, file);

    if (error) {
      throw new AppError({
        code: 'FILE_UPLOAD_FAILED',
        message: error.message
      });
    }

    const { data: { publicUrl } } = this.client.storage
      .from('content-assets')
      .getPublicUrl(data.path);

    return publicUrl;
  }

  // Real-time subscriptions
  subscribeToPostChanges(tenantId: string, callback: (payload: unknown) => void) {
    return this.client
      .channel('content_posts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'content_posts',
          filter: `tenant_id=eq.${tenantId}`
        },
        callback
      )
      .subscribe();
  }

  private mapToContentPostEntity(data: any): ContentPostEntity {
    return new ContentPostEntity(
      data.id,
      data.title,
      data.content,
      data.media_urls || [],
      data.platforms || [],
      data.status as PostStatus,
      data.tenant_id,
      data.author_id,
      data.scheduled_at,
      data.published_at,
      data.created_at,
      data.updated_at
    );
  }
}

export default SupabaseService;