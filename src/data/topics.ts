import type { Topic, TopicCategory } from '../types';
import { TOPICS_PART_1 } from './topicsPart1';
import { TOPICS_PART_2 } from './topicsPart2';

export const TOPIC_CATEGORIES: ('All' | TopicCategory)[] = [
  'All',
  'Body & Daily Habits',
  'Mood & Emotions',
  'Stress & Trauma',
  'Relationships & Life',
  'Neurodiversity & Conditions',
  'Community & Stigma',
];

export const ALL_TOPICS: Topic[] = [...TOPICS_PART_1, ...TOPICS_PART_2];

export function getTopicBySlug(slug?: string): Topic | undefined {
  if (!slug) return undefined;
  return ALL_TOPICS.find((t) => t.slug === slug);
}
