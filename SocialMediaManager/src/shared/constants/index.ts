export const API_ENDPOINTS = {
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  AYRSHARE_API_URL: 'https://app.ayrshare.com/api',
  GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta',
  N8N_WEBHOOK_URL: process.env.EXPO_PUBLIC_N8N_WEBHOOK_URL || '',
  STRIPE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
} as const;

export const STORAGE_KEYS = {
  USER_TOKEN: 'user_token',
  USER_DATA: 'user_data',
  TENANT_DATA: 'tenant_data',
  THEME_PREFERENCE: 'theme_preference',
  ONBOARDING_COMPLETED: 'onboarding_completed'
} as const;

export const QUERY_KEYS = {
  USER: 'user',
  POSTS: 'posts',
  CAMPAIGNS: 'campaigns',
  ANALYTICS: 'analytics',
  SOCIAL_ACCOUNTS: 'social_accounts',
  TEAM_MEMBERS: 'team_members'
} as const;

export const COLORS = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#1f2937',
  textSecondary: '#6b7280',
  border: '#e5e7eb'
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
} as const;

export const TYPOGRAPHY = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32
  },
  weights: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const
  }
} as const;

export const SOCIAL_PLATFORMS = {
  FACEBOOK: {
    name: 'Facebook',
    color: '#1877f2',
    icon: 'facebook'
  },
  INSTAGRAM: {
    name: 'Instagram',
    color: '#e4405f',
    icon: 'instagram'
  },
  TWITTER: {
    name: 'Twitter',
    color: '#1da1f2',
    icon: 'twitter'
  },
  LINKEDIN: {
    name: 'LinkedIn',
    color: '#0077b5',
    icon: 'linkedin'
  },
  YOUTUBE: {
    name: 'YouTube',
    color: '#ff0000',
    icon: 'youtube'
  },
  TIKTOK: {
    name: 'TikTok',
    color: '#000000',
    icon: 'music-note'
  }
} as const;

export const SUBSCRIPTION_PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    features: ['5 posts per month', 'Basic analytics', '1 social account']
  },
  BASIC: {
    name: 'Basic',
    price: 29,
    features: ['50 posts per month', 'Advanced analytics', '5 social accounts', 'Team collaboration']
  },
  PRO: {
    name: 'Pro',
    price: 99,
    features: ['Unlimited posts', 'AI content generation', '20 social accounts', 'Workflow automation']
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 299,
    features: ['Everything in Pro', 'Custom integrations', 'Dedicated support', 'White-label solution']
  }
} as const;