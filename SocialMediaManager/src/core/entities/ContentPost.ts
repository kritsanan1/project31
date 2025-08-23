import { PostStatus, SocialPlatform } from '@/types';

export class ContentPostEntity {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly content: string,
    public readonly mediaUrls: string[],
    public readonly platforms: SocialPlatform[],
    public readonly status: PostStatus,
    public readonly tenantId: string,
    public readonly authorId: string,
    public readonly scheduledAt?: string,
    public readonly publishedAt?: string,
    public readonly createdAt: string = new Date().toISOString(),
    public readonly updatedAt: string = new Date().toISOString()
  ) {}

  get isScheduled(): boolean {
    return this.status === PostStatus.SCHEDULED && !!this.scheduledAt;
  }

  get isPublished(): boolean {
    return this.status === PostStatus.PUBLISHED && !!this.publishedAt;
  }

  get isDraft(): boolean {
    return this.status === PostStatus.DRAFT;
  }

  get hasFailed(): boolean {
    return this.status === PostStatus.FAILED;
  }

  get hasMedia(): boolean {
    return this.mediaUrls.length > 0;
  }

  get wordCount(): number {
    return this.content.trim().split(/\s+/).length;
  }

  get characterCount(): number {
    return this.content.length;
  }

  canBeScheduled(): boolean {
    return this.isDraft && this.platforms.length > 0 && this.content.trim().length > 0;
  }

  canBePublished(): boolean {
    return this.canBeScheduled();
  }

  getCharacterLimitForPlatform(platform: SocialPlatform): number {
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

  isWithinCharacterLimit(platform: SocialPlatform): boolean {
    return this.characterCount <= this.getCharacterLimitForPlatform(platform);
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      mediaUrls: this.mediaUrls,
      platforms: this.platforms,
      status: this.status,
      tenantId: this.tenantId,
      authorId: this.authorId,
      scheduledAt: this.scheduledAt,
      publishedAt: this.publishedAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}