import type { PauseBuddy } from '../types';

export const PAUSE_BUDDIES: PauseBuddy[] = [
  {
    id: 'capybara',
    name: 'Mosi the Unbothered Capybara',
    tagline: 'Chief Officer of Slowing Down',
    imageKey: 'capybara',
    reminders: [
      'Quick check: unclench your jaw, drop your tongue from the roof of your mouth, and let your shoulders fall two inches.',
      'Mosi is balancing a tiny tangerine on his head and still has zero urgent emails. You can take a five-minute break too.',
      'You do not have to solve the whole year before dinner. Picking one tiny next step counts.',
      'Plot twist: resting when you are tired is not laziness — it is basic biological maintenance.',
      'If everything feels loud right now, imagine soaking in a giant warm bowl of herbal tea with zero notifications.',
    ],
  },
  {
    id: 'frog',
    name: 'Pebble the Rain Frog',
    tagline: 'Specialist in Tiny Umbrellas',
    imageKey: 'frog',
    reminders: [
      'Reminder: you are basically a very interesting houseplant with complicated emotions. Have you had a sip of water today?',
      'A single eucalyptus leaf does not stop the rainstorm, but it makes waiting it out noticeably cozier.',
      'Blink slowly three times and look at something far away from your screen. Your eyes just sent you a thank-you note.',
      'Having a heavy day does not cancel out the progress you made last week. Even frogs sit still when the sky is gray.',
      'Gentle check-in: have you eaten something today that wasn’t pure adrenaline and vibes?',
    ],
  },
  {
    id: 'otter',
    name: 'Nala the Pebble Otter',
    tagline: 'Keeper of One Good Thing',
    imageKey: 'otter',
    reminders: [
      'Sea otters hold onto a favorite pebble in their pocket. What is one small, ordinary thing that brings you even 2% comfort today?',
      'Sometimes floating on your back instead of swimming upstream is the smartest move in the river.',
      'You are allowed to reply to a non-urgent text tomorrow and protect your energy tonight.',
      'Notice the weight of your feet on the floor or your back against the chair. You are here, right now, and this moment is survivable.',
      'Be half as kind to yourself today as you would be to a friend who texted saying they were struggling.',
    ],
  },
];

export const SELF_CARE_PRACTICES = [
  {
    id: 'grounding',
    title: 'Grounding in the present',
    summary:
      'When thoughts sprint ahead or memories pull you backward, anchoring to physical senses helps signal safety to your nervous system.',
    ideas: [
      'Press both feet gently into the floor and notice the temperature and texture beneath them.',
      'Run cool or warm water over your hands for 20 seconds and pay attention to the feeling.',
      'Name five colors you can see around the room without judging them.',
    ],
  },
  {
    id: 'breathing',
    title: 'Slow, steady breathing',
    summary:
      'Making your exhale slightly longer than your inhale can gently nudge your body toward a calmer state.',
    ideas: [
      'Try inhaling for 4 counts, holding softly for 2, and exhaling for 6 counts.',
      'If counting feels tight or uncomfortable, simply sigh out slowly through your mouth once or twice.',
      'Keep your shoulders relaxed — breath work should feel gentle, never forced.',
    ],
  },
  {
    id: 'journaling',
    title: 'Unfiltered journaling',
    summary:
      'Putting swirling thoughts onto paper gives your mind a little extra room so you do not have to carry everything in working memory.',
    ideas: [
      'Write for three messy minutes without checking grammar or spelling.',
      'Divide a page into two columns: “In my control today” and “Not mine to carry right now.”',
      'End with one honest sentence about what you need most in the next hour.',
    ],
  },
  {
    id: 'movement',
    title: 'Gentle, joyful movement',
    summary:
      'Movement does not have to mean an intense workout. Small shifts help release built-up stress tension.',
    ideas: [
      'Roll your shoulders slowly, stretch your wrists, or shake out your hands for 15 seconds.',
      'Take a ten-minute walk outside and notice the sky, trees, or sounds around you.',
      'Put on one song you genuinely like and move, sway, or stretch at whatever pace fits your body.',
    ],
  },
  {
    id: 'sleep',
    title: 'Kind sleep routines',
    summary:
      'Consistent wind-down cues make it easier for your brain to recognize when it is safe to rest.',
    ideas: [
      'Dim bright screens 30 minutes before bed when possible, or switch to a warm night filter.',
      'Keep a consistent wake-up window rather than stressing over a single restless night.',
      'If you cannot sleep after a while, step into dim light and do something quiet until drowsiness returns.',
    ],
  },
  {
    id: 'boundaries',
    title: 'Protecting gentle boundaries',
    summary:
      'Saying “not right now” or pausing draining conversations protects your capacity to show up honestly later.',
    ideas: [
      'Try: “I care about you, and I want to listen properly — can we talk tomorrow afternoon?”',
      'Mute noisy group chats or news alerts for a few hours without explaining yourself to everyone.',
      'Remember that someone feeling disappointed does not automatically mean you did something wrong.',
    ],
  },
  {
    id: 'nourishment',
    title: 'Nourishing food & water',
    summary:
      'Your brain uses steady fuel, hydration, vitamins, and minerals throughout the day to support energy and focus.',
    ideas: [
      'When cooking feels impossible, “good enough” fuel counts: fruit and peanuts, toast with eggs, yogurt, or oats.',
      'Keep a glass or bottle of water within arm’s reach — mild dehydration can feel surprisingly like fog or irritability.',
      'Visit our “Can a Diet Affect How You Feel?” guide in the Learn hub for simple, affordable everyday ideas.',
    ],
  },
  {
    id: 'connection',
    title: 'Reaching out to someone trusted',
    summary:
      'You do not have to wait until you have the right words to connect with another person.',
    ideas: [
      'Send a low-pressure text: “Hey, having a rough day — no need to fix it, just wanted to say hi.”',
      'Sit quietly near a friend, sibling, or family member while doing separate everyday things.',
      'If talking to people you know feels hard, explore our community group, AI info tool, or Find Support page.',
    ],
  },
];

export const GROUNDING_STEPS = [
  {
    count: 5,
    sense: 'See',
    prompt: 'Look slowly around you and notice 5 things you can see right now.',
    hint: 'A patch of sunlight, a mug handle, a shadow on the wall, the edge of a leaf, a seam in your shirt.',
  },
  {
    count: 4,
    sense: 'Feel',
    prompt: 'Notice 4 physical things you can feel against your body.',
    hint: 'Your feet on the floor, fabric on your arms, cool air on your cheeks, the warmth of your hands together.',
  },
  {
    count: 3,
    sense: 'Hear',
    prompt: 'Listen gently for 3 sounds — near or far.',
    hint: 'Distant traffic, birds, a fan humming, wind, or the quiet sound of your own breathing.',
  },
  {
    count: 2,
    sense: 'Smell',
    prompt: 'Notice 2 subtle scents around you (or picture 2 comforting ones).',
    hint: 'Soap, rain, tea, fresh paper, warm toast, or cut grass.',
  },
  {
    count: 1,
    sense: 'Anchor',
    prompt: 'Name 1 small taste, or take 1 slow, kind breath and say one gentle truth to yourself.',
    hint: 'For example: “Right now, in this exact moment, I am doing the best I can.”',
  },
];

export const JOURNAL_PROMPTS = [
  'If my mind were weather right now, what would the forecast look like?',
  'What is one heavy thing I can put down for just the next hour?',
  'What would I gently say to a close friend who felt the exact way I feel today?',
  'What drained my energy recently, and what quietly restored even a tiny bit of it?',
  'What is one small, ordinary moment from this week that deserves a little credit?',
  'Which boundary would make next week feel a little more breathable?',
  'What do I wish someone would ask me — or simply sit beside me and understand?',
];

export const BUBBLE_LABELS = [
  'overthinking a text',
  '2am what-ifs',
  'tight shoulders',
  'unread emails',
  'perfectionism',
  'doomscrolling',
  'comparing myself',
  'tiny awkward moment',
  'rushing everything',
  'forgetting to drink water',
  'people-pleasing',
  'monday dread',
  'loud group chats',
  'clenched jaw',
  'that 2019 typo',
  'trying to fix it all',
  'imposter noise',
  'skipped lunch',
];

export const BUBBLE_POP_NOTES = [
  'Pop! Your shoulders are officially invited to drop two inches.',
  'Gone like a soap bubble in a nice breeze.',
  'Tiny win unlocked. Also, take a slow sip of water if you have one nearby.',
  'Unclench your jaw — your teeth do not need to be in a wrestling match.',
  'That bubble had main-character energy. Now it is just sparkles.',
  'Soft exhale. You just gave your brain a three-second vacation.',
  'A tiny frog in a leaf umbrella is quietly cheering for you.',
  'Nothing huge needs to be solved during this pop. Just breathe.',
  'Blink slowly! Your eyes have been working overtime.',
  'Bonus calm point awarded for showing up today.',
];

export const COMMUNITY_GUIDELINES = [
  {
    title: 'Lead with respect and kindness',
    detail: 'Listen without judgment, sarcasm, or dismissing someone else’s feelings. Everyone arrives from a different background.',
  },
  {
    title: 'Protect privacy — yours and others’',
    detail: 'Avoid sharing full legal names, addresses, passwords, or private screenshots of what other members share in the group.',
  },
  {
    title: 'Zero harassment, hate, or spam',
    detail: 'Bullying, discrimination, unwanted direct messages, scams, or graphic/harmful content are never welcome.',
  },
  {
    title: 'Peer support, not diagnosing',
    detail: 'Share encouragement and lived perspective carefully, not medical diagnoses, prescriptions, or instructions to stop treatment.',
  },
  {
    title: 'Not an emergency or crisis line',
    detail: 'If someone is in immediate danger, encourage contacting local emergency services or verified crisis helplines right away.',
  },
];
