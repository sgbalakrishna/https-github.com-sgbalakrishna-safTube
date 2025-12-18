
export enum Category {
  READING = 'Reading',
  MATH = 'Math',
  DIY = 'DIY & Play',
  CRAFTS = 'Art & Crafts',
  MUSIC = 'Music',
  SCIENCE = 'Science'
}

export interface UserPreferences {
  language: string;
  location: string;
  interests: Category[];
  hasCompletedOnboarding: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  picture: string;
  isConnected: boolean;
}

export interface Video {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  description: string;
  category: Category;
  duration: string;
  isCalm: boolean;
  educationalScore: number;
}

export interface UserSettings {
  dailyLimitMinutes: number;
  remainingMinutes: number;
  lastResetDate: string;
  parentPin: string;
  blockedVideos: string[];
  blockedKeywords: string[];
  watchHistory: string[];
  activeCategories: Category[];
  preferences: UserPreferences;
  userProfile?: UserProfile;
}
