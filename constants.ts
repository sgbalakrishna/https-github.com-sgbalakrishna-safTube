
import { Category, Video, UserPreferences } from './types';

export const INITIAL_PREFERENCES: UserPreferences = {
  language: 'English',
  location: '',
  interests: [],
  hasCompletedOnboarding: false,
};

export const INITIAL_WHITESPACE_VIDEOS: Video[] = [
  {
    id: 'Tf71fSOnU38',
    title: 'How do Bees Make Honey?',
    channelTitle: 'SciShow Kids',
    thumbnail: 'https://i.ytimg.com/vi/Tf71fSOnU38/hqdefault.jpg',
    description: 'Learn all about bees and how they create delicious honey!',
    category: Category.SCIENCE,
    duration: '4:15',
    isCalm: true,
    educationalScore: 9
  },
  {
    id: 'f-v0B-7jC-o',
    title: 'Phonics Song with Two Words',
    channelTitle: 'ChuChu TV',
    thumbnail: 'https://i.ytimg.com/vi/f-v0B-7jC-o/hqdefault.jpg',
    description: 'A classic phonics song to help children learn alphabet sounds.',
    category: Category.READING,
    duration: '3:50',
    isCalm: true,
    educationalScore: 8
  }
];

export const APP_THEME = {
  primary: '#007AFF', // iOS Blue
  secondary: '#34C759', // iOS Green
  accent: '#FF9500', // iOS Orange
  background: '#F2F2F7', // iOS System Background
  card: '#FFFFFF',
  text: '#000000',
  subtext: '#8E8E93',
};
