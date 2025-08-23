import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_ENDPOINTS } from '@/shared/constants';
import { SocialPlatform, AppError } from '@/shared/types';

export interface AyrsharePostData {
  post: string;
  platforms: string[];
  mediaUrls?: string[];
  scheduleDate?: string;
  profileKey?: string;
}

export interface AyrshareResponse<T = unknown> {
  status: string;
  data?: T;
  errors?: string[];
}

export interface SocialAccount {
  platform: string;
  username: string;
  profileKey: string;
  isActive: boolean;
}

class AyrshareService {
  private client: AxiosInstance;
  private static instance: AyrshareService;

  private constructor() {
    this.client = axios.create({
      baseURL: API_ENDPOINTS.AYRSHARE_API_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor to add API key
    this.client.interceptors.request.use((config: AxiosRequestConfig) => {
      const apiKey = process.env.EXPO_PUBLIC_AYRSHARE_API_KEY;
      if (apiKey) {
        if (!config.headers) {
          config.headers = {};
        }
        (config.headers as any).Authorization = `Bearer ${apiKey}`;
      }
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: any) => {
        if (error.response?.data?.errors) {
          throw new AppError({
            code: 'AYRSHARE_API_ERROR',
            message: error.response.data.errors.join(', ')
          });
        }
        throw new AppError({
          code: 'AYRSHARE_REQUEST_FAILED',
          message: error.message || 'Request to Ayrshare API failed'
        });
      }
    );
  }

  static getInstance(): AyrshareService {
    if (!AyrshareService.instance) {
      AyrshareService.instance = new AyrshareService();
    }
    return AyrshareService.instance;
  }

  async publishPost(postData: AyrsharePostData): Promise<AyrshareResponse> {
    try {
      const response = await this.client.post('/post', {
        post: postData.post,
        platforms: this.mapPlatformsToAyrshare(postData.platforms),
        mediaUrls: postData.mediaUrls,
        profileKey: postData.profileKey
      });

      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'POST_PUBLISH_FAILED',
        message: 'Failed to publish post to social media platforms'
      });
    }
  }

  async schedulePost(postData: AyrsharePostData): Promise<AyrshareResponse> {
    if (!postData.scheduleDate) {
      throw new AppError({
        code: 'MISSING_SCHEDULE_DATE',
        message: 'Schedule date is required for scheduled posts'
      });
    }

    try {
      const response = await this.client.post('/post', {
        post: postData.post,
        platforms: this.mapPlatformsToAyrshare(postData.platforms),
        mediaUrls: postData.mediaUrls,
        scheduleDate: postData.scheduleDate,
        profileKey: postData.profileKey
      });

      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'POST_SCHEDULE_FAILED',
        message: 'Failed to schedule post'
      });
    }
  }

  async getPostHistory(limit: number = 50): Promise<AyrshareResponse> {
    try {
      const response = await this.client.get('/history', {
        params: { lastRecords: limit }
      });

      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'HISTORY_FETCH_FAILED',
        message: 'Failed to fetch post history'
      });
    }
  }

  async getPostAnalytics(postId: string): Promise<AyrshareResponse> {
    try {
      const response = await this.client.get(`/analytics/post/${postId}`);
      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'ANALYTICS_FETCH_FAILED',
        message: 'Failed to fetch post analytics'
      });
    }
  }

  async getSocialAccounts(): Promise<SocialAccount[]> {
    try {
      const response = await this.client.get('/profiles');
      
      if (response.data.status === 'success' && response.data.data) {
        return response.data.data.map((account: any) => ({
          platform: account.platform,
          username: account.username,
          profileKey: account.profileKey,
          isActive: account.isActive
        }));
      }

      return [];
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'ACCOUNTS_FETCH_FAILED',
        message: 'Failed to fetch social media accounts'
      });
    }
  }

  async addSocialAccount(platform: string, accessToken: string): Promise<AyrshareResponse> {
    try {
      const response = await this.client.post('/profiles', {
        platform: platform.toLowerCase(),
        accessToken
      });

      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'ACCOUNT_ADD_FAILED',
        message: `Failed to add ${platform} account`
      });
    }
  }

  async removeSocialAccount(profileKey: string): Promise<AyrshareResponse> {
    try {
      const response = await this.client.delete(`/profiles/${profileKey}`);
      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'ACCOUNT_REMOVE_FAILED',
        message: 'Failed to remove social media account'
      });
    }
  }

  async deleteScheduledPost(postId: string): Promise<AyrshareResponse> {
    try {
      const response = await this.client.delete(`/delete/${postId}`);
      return response.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'SCHEDULED_POST_DELETE_FAILED',
        message: 'Failed to delete scheduled post'
      });
    }
  }

  async uploadMedia(file: File | Blob): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await this.client.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.status === 'success' && response.data.data?.url) {
        return response.data.data.url;
      }

      throw new AppError({
        code: 'MEDIA_UPLOAD_FAILED',
        message: 'Failed to upload media file'
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'MEDIA_UPLOAD_FAILED',
        message: 'Failed to upload media file'
      });
    }
  }

  private mapPlatformsToAyrshare(platforms: string[]): string[] {
    const platformMap: Record<string, string> = {
      [SocialPlatform.FACEBOOK]: 'facebook',
      [SocialPlatform.INSTAGRAM]: 'instagram',
      [SocialPlatform.TWITTER]: 'twitter',
      [SocialPlatform.LINKEDIN]: 'linkedin',
      [SocialPlatform.YOUTUBE]: 'youtube',
      [SocialPlatform.TIKTOK]: 'tiktok'
    };

    return platforms.map(platform => platformMap[platform] || platform.toLowerCase());
  }
}

export default AyrshareService;