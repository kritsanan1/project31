# AI Development Rules and Tech Stack Overview

This document outlines the core technologies and specific libraries to be used for various functionalities within the Social Media Manager application. Adhering to these guidelines ensures consistency, maintainability, and leverages the strengths of our chosen tech stack.

## Tech Stack Overview

*   **Framework**: Expo SDK (React Native) for cross-platform mobile development.
*   **Language**: TypeScript for type safety and improved code quality.
*   **State Management**: React Context for global UI state and React Query for server-side data fetching and caching.
*   **Database & Authentication**: Supabase (PostgreSQL) for the backend database and user authentication.
*   **UI Library**: React Native Paper for consistent and accessible UI components.
*   **Navigation**: React Navigation v6 for all application navigation flows (stack, tabs).
*   **Forms & Validation**: React Hook Form for efficient form management, coupled with Yup for schema validation.
*   **Payments**: Stripe React Native SDK for handling all payment processing.
*   **AI Integration**: Google Gemini for AI-powered content generation and optimization.
*   **Social Media API**: Ayrshare for multi-platform social media publishing and analytics.
*   **Animations**: React Native Reanimated and Gesture Handler for fluid and interactive UI.

## Library Usage Rules

To maintain a cohesive and efficient codebase, please follow these rules when implementing features:

*   **UI Components**: Use **React Native Paper** for all standard UI elements (buttons, inputs, cards, etc.). If a specific component is not available or doesn't meet requirements, create a custom component following the existing design patterns.
*   **Navigation**: All screen transitions and tab navigation must be implemented using **React Navigation v6**.
*   **State Management**:
    *   For application-wide, client-side state (e.g., user session, theme), use **React Context**.
    *   For managing server data, fetching, caching, and synchronization, use **React Query**.
*   **Forms**: Implement all forms using **React Hook Form**. For input validation, always use **Yup** schemas.
*   **Backend Interactions**: All direct database and authentication operations should go through the **SupabaseService** (which uses `@supabase/supabase-js`).
*   **Social Media Posting**: Use the **AyrshareService** for publishing, scheduling, and retrieving analytics related to social media posts.
*   **AI Functionality**: Integrate AI features (content generation, optimization, hashtag generation) via the **GeminiService**.
*   **Payments**: Utilize the **Stripe React Native SDK** for any payment-related functionalities.
*   **Icons**: Use **`@expo/vector-icons`** (specifically `Ionicons` as seen in `MainNavigator.tsx`) for all icons.
*   **Date Handling**: For any date manipulation, formatting, or comparison, use **`date-fns`**.
*   **HTTP Requests**: For external API calls (e.g., to Ayrshare or Gemini), **`axios`** is the preferred library.
*   **Secure Storage**: For storing sensitive user data locally, use **`expo-secure-store`**.
*   **Unique IDs**: Generate unique identifiers using the **`uuid`** package.
*   **Animations**: For complex animations and gesture handling, use **`react-native-reanimated`** and **`react-native-gesture-handler`**.