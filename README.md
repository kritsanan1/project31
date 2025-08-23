# Social Media Manager - Enterprise Mobile App

A comprehensive enterprise-grade social media management application built with Expo Framework and React Native, featuring AI-powered content generation, multi-platform scheduling, and advanced analytics.

## 🚀 Features

- **Multi-Platform Social Media Management**: Support for Facebook, Instagram, Twitter, LinkedIn, YouTube, and TikTok
- **AI-Powered Content Generation**: Integrated with Google Gemini for intelligent content creation and optimization
- **Advanced Scheduling**: Drag-and-drop calendar interface for content planning
- **Real-time Collaboration**: Team management and collaborative content creation
- **Comprehensive Analytics**: Detailed performance tracking and insights
- **Workflow Automation**: Integration with n8n for automated content workflows
- **Subscription Management**: Stripe integration for billing and payments
- **Multi-tenant Architecture**: Enterprise-ready with tenant isolation
- **Offline-First**: Seamless offline functionality with data synchronization

## 🏗️ Architecture

This application follows Clean Architecture principles with clear separation of concerns:

```
src/
├── core/                 # Business logic and entities
│   ├── entities/        # Domain entities
│   └── usecases/        # Business use cases
├── data/                # Data layer
│   ├── repositories/    # Repository implementations
│   └── services/        # External service integrations
├── presentation/        # UI layer
│   ├── components/      # Reusable UI components
│   ├── screens/         # Screen components
│   ├── contexts/        # React contexts
│   ├── hooks/           # Custom hooks
│   └── navigation/      # Navigation configuration
└── shared/              # Shared utilities and types
    ├── types/           # TypeScript type definitions
    ├── utils/           # Utility functions
    └── constants/       # App constants
```

## 🛠️ Tech Stack

- **Framework**: Expo SDK (React Native)
- **Language**: TypeScript
- **State Management**: React Context + React Query
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth + Google OAuth
- **UI Library**: React Native Paper
- **Navigation**: React Navigation v6
- **Forms**: React Hook Form + Yup validation
- **Payments**: Stripe React Native SDK
- **Charts**: React Native Chart Kit
- **Animations**: React Native Reanimated + Gesture Handler

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SocialMediaManager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Fill in your API keys and configuration values in the `.env` file.

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on your preferred platform**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

## 🔧 Configuration

### Supabase Setup

1. Create a new Supabase project
2. Set up the database schema (SQL files will be provided)
3. Configure Row Level Security (RLS) policies
4. Add your Supabase URL and anon key to `.env`

### API Integrations

- **Ayrshare**: Sign up at [ayrshare.com](https://ayrshare.com) for social media API access
- **Google Gemini**: Get API key from [Google AI Studio](https://makersuite.google.com)
- **Stripe**: Create account at [stripe.com](https://stripe.com) for payment processing
- **n8n**: Set up n8n instance for workflow automation

## 📱 Platform Support

- **iOS**: iOS 13.0+
- **Android**: Android 6.0+ (API level 23)
- **Web**: Modern browsers with ES6 support

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 📦 Building for Production

### iOS
```bash
# Build for iOS
eas build --platform ios

# Submit to App Store
eas submit --platform ios
```

### Android
```bash
# Build for Android
eas build --platform android

# Submit to Google Play
eas submit --platform android
```

## 🔒 Security Considerations

- All API keys are stored securely using Expo SecureStore
- Supabase Row Level Security (RLS) enforces data isolation
- HTTPS is enforced for all API communications
- Input validation on both client and server sides
- Regular security audits of dependencies

## 🎨 Design System

The app follows a consistent design system with:
- Material Design 3 principles
- Consistent color palette and typography
- Responsive layouts for all screen sizes
- Accessibility compliance (WCAG 2.1 Level AA)
- Dark mode support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation wiki

## 🗺️ Roadmap

- [ ] Advanced AI content suggestions
- [ ] Video content management
- [ ] Advanced team permissions
- [ ] Custom branding options
- [ ] API for third-party integrations
- [ ] Advanced analytics dashboard
- [ ] Workflow automation builder
- [ ] Multi-language support

---

Built with ❤️ using Expo and React Native