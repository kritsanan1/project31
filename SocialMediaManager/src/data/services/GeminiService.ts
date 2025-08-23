import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_ENDPOINTS } from '@/shared/constants';
import { AppError, SocialPlatform } from '@/shared/types';

export interface ContentGenerationRequest {
  prompt: string;
  platform?: SocialPlatform;
  tone?: 'professional' | 'casual' | 'friendly' | 'authoritative' | 'humorous';
  maxLength?: number;
  includeHashtags?: boolean;
  includeEmojis?: boolean;
}

export interface ContentOptimizationRequest {
  content: string;
  platform: SocialPlatform;
  targetAudience?: string;
  goals?: string[];
}

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

class GeminiService {
  private client: AxiosInstance;
  private static instance: GeminiService;

  private constructor() {
    this.client = axios.create({
      baseURL: API_ENDPOINTS.GEMINI_API_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor to add API key
    this.client.interceptors.request.use((config: AxiosRequestConfig) => {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (apiKey) {
        config.params = { ...config.params, key: apiKey };
      }
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: any) => {
        throw new AppError({
          code: 'GEMINI_API_ERROR',
          message: error.response?.data?.error?.message || error.message || 'Gemini API request failed'
        });
      }
    );
  }

  static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  async generateContent(request: ContentGenerationRequest): Promise<string> {
    try {
      const prompt = this.buildContentGenerationPrompt(request);
      
      const response = await this.client.post('/models/gemini-pro:generateContent', {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: request.maxLength ? Math.min(request.maxLength * 2, 1024) : 512
        }
      });

      const generatedText = this.extractTextFromResponse(response.data);
      return this.postProcessContent(generatedText, request);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'CONTENT_GENERATION_FAILED',
        message: 'Failed to generate content using AI'
      });
    }
  }

  async optimizeContent(request: ContentOptimizationRequest): Promise<{
    optimizedContent: string;
    suggestions: string[];
    score: number;
  }> {
    try {
      const prompt = this.buildContentOptimizationPrompt(request);
      
      const response = await this.client.post('/models/gemini-pro:generateContent', {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          topK: 20,
          topP: 0.8,
          maxOutputTokens: 1024
        }
      });

      const result = this.extractTextFromResponse(response.data);
      return this.parseOptimizationResult(result);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'CONTENT_OPTIMIZATION_FAILED',
        message: 'Failed to optimize content using AI'
      });
    }
  }

  async generateHashtags(content: string, platform: SocialPlatform, count: number = 5): Promise<string[]> {
    try {
      const prompt = `Generate ${count} relevant hashtags for the following ${platform} post. 
      Return only the hashtags, one per line, without the # symbol:
      
      Content: "${content}"`;

      const response = await this.client.post('/models/gemini-pro:generateContent', {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.5,
          topK: 30,
          topP: 0.9,
          maxOutputTokens: 200
        }
      });

      const result = this.extractTextFromResponse(response.data);
      return result
        .split('\n')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
        .slice(0, count)
        .map(tag => tag.startsWith('#') ? tag : `#${tag}`);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'HASHTAG_GENERATION_FAILED',
        message: 'Failed to generate hashtags using AI'
      });
    }
  }

  async generateCaption(imageDescription: string, platform: SocialPlatform, tone: string = 'casual'): Promise<string> {
    try {
      const characterLimit = this.getCharacterLimitForPlatform(platform);
      const prompt = `Create an engaging ${tone} caption for a ${platform} post based on this image description: "${imageDescription}". 
      Keep it under ${characterLimit} characters and make it platform-appropriate.`;

      const response = await this.client.post('/models/gemini-pro:generateContent', {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: Math.min(characterLimit * 2, 512)
        }
      });

      return this.extractTextFromResponse(response.data);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'CAPTION_GENERATION_FAILED',
        message: 'Failed to generate caption using AI'
      });
    }
  }

  async analyzeContentSentiment(content: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
    emotions: string[];
  }> {
    try {
      const prompt = `Analyze the sentiment and emotions in this content. Return a JSON response with:
      - sentiment: "positive", "negative", or "neutral"
      - confidence: number between 0 and 1
      - emotions: array of detected emotions
      
      Content: "${content}"`;

      const response = await this.client.post('/models/gemini-pro:generateContent', {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          topK: 10,
          topP: 0.5,
          maxOutputTokens: 256
        }
      });

      const result = this.extractTextFromResponse(response.data);
      try {
        return JSON.parse(result);
      } catch {
        // Fallback if JSON parsing fails
        return {
          sentiment: 'neutral' as const,
          confidence: 0.5,
          emotions: ['neutral']
        };
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError({
        code: 'SENTIMENT_ANALYSIS_FAILED',
        message: 'Failed to analyze content sentiment'
      });
    }
  }

  private buildContentGenerationPrompt(request: ContentGenerationRequest): string {
    let prompt = `Create ${request.tone || 'engaging'} content for ${request.platform || 'social media'} based on: "${request.prompt}"`;

    if (request.maxLength) {
      prompt += ` Keep it under ${request.maxLength} characters.`;
    }

    if (request.platform) {
      const characterLimit = this.getCharacterLimitForPlatform(request.platform);
      prompt += ` This is for ${request.platform}, so keep it under ${characterLimit} characters.`;
    }

    if (request.includeHashtags) {
      prompt += ' Include relevant hashtags.';
    }

    if (request.includeEmojis) {
      prompt += ' Include appropriate emojis.';
    }

    prompt += ' Make it engaging and platform-appropriate.';

    return prompt;
  }

  private buildContentOptimizationPrompt(request: ContentOptimizationRequest): string {
    let prompt = `Analyze and optimize this ${request.platform} content: "${request.content}"
    
    Provide:
    1. Optimized version of the content
    2. List of improvement suggestions
    3. Quality score (1-10)
    
    Format as JSON with keys: optimizedContent, suggestions (array), score (number)`;

    if (request.targetAudience) {
      prompt += ` Target audience: ${request.targetAudience}`;
    }

    if (request.goals && request.goals.length > 0) {
      prompt += ` Goals: ${request.goals.join(', ')}`;
    }

    return prompt;
  }

  private extractTextFromResponse(response: GeminiResponse): string {
    if (response.candidates && response.candidates.length > 0) {
      const candidate = response.candidates[0];
      if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
        return candidate.content.parts[0].text.trim();
      }
    }
    throw new AppError({
      code: 'INVALID_GEMINI_RESPONSE',
      message: 'Invalid response format from Gemini API'
    });
  }

  private postProcessContent(content: string, request: ContentGenerationRequest): string {
    let processed = content;

    // Ensure character limit compliance
    if (request.maxLength && processed.length > request.maxLength) {
      processed = processed.substring(0, request.maxLength - 3) + '...';
    }

    // Platform-specific post-processing
    if (request.platform) {
      const limit = this.getCharacterLimitForPlatform(request.platform);
      if (processed.length > limit) {
        processed = processed.substring(0, limit - 3) + '...';
      }
    }

    return processed;
  }

  private parseOptimizationResult(result: string): {
    optimizedContent: string;
    suggestions: string[];
    score: number;
  } {
    try {
      const parsed = JSON.parse(result);
      return {
        optimizedContent: parsed.optimizedContent || result,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        score: typeof parsed.score === 'number' ? parsed.score : 7
      };
    } catch {
      // Fallback parsing if JSON fails
      return {
        optimizedContent: result,
        suggestions: ['Consider adding more engaging elements', 'Check character count for platform'],
        score: 7
      };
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

export default GeminiService;