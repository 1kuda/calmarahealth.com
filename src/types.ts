export type PageId =
  | 'home'
  | 'learn'
  | 'self-care'
  | 'safe-space'
  | 'talk-ai'
  | 'find-support'
  | 'urgent-help'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'accessibility';

export interface RouteState {
  page: PageId;
  topicSlug?: string;
}

export interface HeroOrbitState {
  yaw: number;
  pitch: number;
  dragging: boolean;
}

export type TopicCategory =
  | 'Mood & Emotions'
  | 'Stress & Trauma'
  | 'Relationships & Life'
  | 'Body & Daily Habits'
  | 'Neurodiversity & Conditions'
  | 'Community & Stigma';

export interface TopicSource {
  label: string;
  organization: string;
  url?: string;
  isPlaceholder?: boolean;
  note?: string;
}

export interface Topic {
  slug: string;
  title: string;
  shortTitle: string;
  category: TopicCategory;
  readMinutes: number;
  featured?: boolean;
  featuredBadge?: string;
  contentNote?: string;
  imageKey?: 'foodMood' | 'twoCupsTea' | 'communityCircle' | 'calmWindow';
  interactiveWidget?: 'nutrients' | 'relationships';
  summary: string;
  intro: string[];
  commonSigns: string[];
  helpfulSteps: string[];
  seekingSupport: string[];
  reachOutSooner?: string;
  sources: TopicSource[];
  relatedSlugs: string[];
}

export interface NutrientItem {
  id: string;
  name: string;
  group: string;
  accent: 'sage' | 'sky' | 'clay';
  shortRole: string;
  whyItMatters: string;
  everydayFoods: string[];
  africanAndBudgetFriendly: string[];
  smartTip: string;
  cautionNote?: string;
}

export interface RelationshipReframe {
  id: string;
  situation: string;
  tensePhrase: string;
  whyItStings: string;
  calmerPhrase: string;
  whyItHelps: string;
}

export interface ChatActionLink {
  label: string;
  route: RouteState;
  tone?: 'sage' | 'sky' | 'urgent';
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  isCrisis?: boolean;
  isError?: boolean;
  actions?: ChatActionLink[];
  piiReminder?: boolean;
}

export interface PauseBuddy {
  id: string;
  name: string;
  tagline: string;
  imageKey: 'capybara' | 'frog' | 'otter';
  reminders: string[];
}

export interface EmergencyRegion {
  id: string;
  label: string;
  emergencyNumber: string;
  emergencyVerified: boolean;
  helplines: {
    name: string;
    contact: string;
    hours: string;
    notes: string;
    url?: string;
    isPlaceholder: boolean;
  }[];
}
