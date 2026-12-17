import amusingCapybara from '../assets/amusing-capybara.jpg';
import amusingFrog from '../assets/amusing-frog.jpg';
import amusingOtter from '../assets/amusing-otter.jpg';
import calmWindow from '../assets/calm-window.jpg';
import communityCircle from '../assets/community-circle.jpg';
import foodMood from '../assets/food-mood.jpg';
import twoCupsTea from '../assets/two-cups-tea.jpg';

export const ASSETS = {
  capybara: {
    src: amusingCapybara,
    alt: 'A soft matte-clay illustration of a peaceful smiling capybara soaking in a warm sage-green ceramic bowl with a tiny tangerine balanced on its head and eucalyptus leaves beside it.',
  },
  frog: {
    src: amusingFrog,
    alt: 'A soft matte-clay illustration of a plump happy sage-green rain frog sitting on a smooth river stone, holding a single eucalyptus leaf over its head like a tiny umbrella.',
  },
  otter: {
    src: amusingOtter,
    alt: 'A soft matte-clay illustration of a smiling sea otter floating calmly on its back inside a pale mist-blue ceramic dish, hugging a smooth pale pebble.',
  },
  calmWindow: {
    src: calmWindow,
    alt: 'A serene painted illustration of a ginger-and-white cat curled asleep on a sunlit window ledge beside a potted green plant and a steaming stoneware mug of herbal tea overlooking soft green hills.',
  },
  communityCircle: {
    src: communityCircle,
    alt: 'Five smooth rounded wooden and ceramic abstract figures in terracotta, walnut, honey oak, sage, and slate blue sitting in a welcoming open circle around a softly glowing amber pebble.',
  },
  foodMood: {
    src: foodMood,
    alt: 'A sunlit flat-lay of nourishing whole foods on warm cream linen: a sage bowl of oats topped with berries and walnuts, a halved orange, ripe avocado, fresh spinach leaves, golden lentils, and roasted peanuts.',
  },
  twoCupsTea: {
    src: twoCupsTea,
    alt: 'Two handcrafted speckled ceramic mugs of chamomile herbal tea resting side by side on a sunlit pale oak table next to a sprig of fresh sage leaves.',
  },
} as const;
