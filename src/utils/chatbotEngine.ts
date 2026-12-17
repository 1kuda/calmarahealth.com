import type { ChatMessage } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';

function formatTime(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function createMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Crisis & immediate-safety patterns (checked calmly and first, before any topic reply)
const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill\s+myself|end\s+my\s+life|end\s+it\s+all|commit\s+suicide|suicid(al|e)|want\s+to\s+die|wanna\s+die|wish\s+i\s+was\s+dead|better\s+off\s+dead|no\s+reason\s+to\s+live|don'?t\s+want\s+to\s+live|don'?t\s+want\s+to\s+be\s+here\s+anymore|not\s+wake\s+up)\b/i,
  /\b(self[\s-]?harm|hurt(ing)?\s+myself|cut(ting)?\s+myself|harm(ing)?\s+myself|burn(ing)?\s+myself|overdos(e|ing)|take\s+all\s+(the\s+)?pills)\b/i,
  /\b(being\s+(abused|beaten|hit|assaulted)|someone\s+is\s+hurting\s+me|in\s+immediate\s+danger|not\s+safe\s+right\s+now|going\s+to\s+hurt\s+someone|kill\s+(him|her|them|someone)|domestic\s+violence\s+right\s+now|medical\s+emergency|can'?t\s+breathe\s+and\s+chest\s+pain)\b/i,
];

// Light client-side pattern check to gently remind visitors not to share identifying info
const PII_PATTERNS: RegExp[] = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  /\b(\+?\d[\d\s\-()]{7,}\d)\b/,
  /\b(my\s+(home\s+)?address\s+is|my\s+password\s+is|my\s+full\s+name\s+is|passport\s+number|id\s+number)\b/i,
];

const DIAGNOSIS_OR_MED_PATTERNS: RegExp[] = [
  /\b(diagnose\s+me|do\s+i\s+have\s+(depression|anxiety|adhd|autism|bipolar|ocd|ptsd|schizophrenia|borderline|bpd)|am\s+i\s+(depressed|bipolar|autistic|schizophrenic|crazy)|what\s+disorder\s+do\s+i\s+have)\b/i,
  /\b(prescribe|what\s+medication\s+should\s+i\s+take|should\s+i\s+stop\s+taking\s+my\s+meds|dosage\s+of|which\s+antidepressant|can\s+i\s+take\s+\d+\s?mg)\b/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((rx) => rx.test(text));
}

export function detectPotentialPII(text: string): boolean {
  return PII_PATTERNS.some((rx) => rx.test(text));
}

export function getWelcomeMessage(): ChatMessage {
  return {
    id: createMessageId(),
    sender: 'assistant',
    timestamp: formatTime(),
    text:
      'Hi, and welcome to CalmaraHealth. I’m an AI support and information guide — here to listen gently, share plain-language ideas, and point you toward helpful tools or real people.\n\nJust so everything is clear: I’m not a therapist, doctor, or emergency service, and I can’t diagnose conditions or guarantee confidentiality. Please avoid sharing your full name, address, phone number, or passwords.\n\nThere’s no pressure to say everything right — what’s been on your mind today?',
  };
}

export const STARTER_PROMPTS = [
  'I’m feeling really overwhelmed right now',
  'Can what I eat affect how I feel?',
  'I’m struggling with a relationship',
  'Help me calm down and breathe',
  'I’ve been feeling low and tired lately',
  'How can I support a friend who’s hurting?',
  'I can’t sleep — my thoughts won’t stop',
  'I just need a small smile or break',
];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Generates an empathetic, safe, offline guided response while no external
 * AI backend is configured.
 * If a site admin later connects SITE_CONFIG.integrations.aiBackendEndpoint,
 * ChatbotPage will send requests there instead (with this as a clear fallback).
 */
export function buildGuidedReply(userText: string): ChatMessage {
  const clean = userText.trim();
  const lower = clean.toLowerCase();
  const hasPII = detectPotentialPII(clean);

  // 1. Immediate safety check always takes top priority
  if (detectCrisis(clean)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      isCrisis: true,
      piiReminder: hasPII,
      text:
        'Thank you for being honest about how much pain or danger you’re in right now. You don’t have to carry this alone, and you deserve real human care immediately — I’m an automated tool and shouldn’t be your only source of help right now.\n\n• If you are in immediate physical danger, please contact your country’s official local emergency services or go to the nearest hospital emergency department.\n• If it feels safe, please reach out to a trusted person right now (a friend, family member, neighbor, or teacher) and ask them to stay with you.\n• Use our Urgent Help page below to find free, vetted local crisis helplines for your country.\n\nIf you’d like to pause for one slow breath while reaching out to someone, you’re welcome to do that — please connect with live human support right away.',
      actions: [
        { label: 'Go to Urgent Help now', route: { page: 'urgent-help' }, tone: 'urgent' },
        { label: 'Simple breathing exercise', route: { page: 'self-care' }, tone: 'sky' },
      ],
    };
  }

  // 2. Diagnosis / medication boundary
  if (DIAGNOSIS_OR_MED_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'It makes complete sense to want clear answers about what you’re experiencing or what might help. Because I’m an AI information tool — not a doctor, psychiatrist, or therapist — I can’t diagnose conditions, recommend specific medications, or advise changing any prescription.\n\nOnly a qualified healthcare professional can assess your full picture safely. If you’d like, I can share plain-language background about a topic you’re curious about, or help you think of 2–3 gentle questions to bring to a doctor or clinic visit. What feels most useful right now?',
      actions: [
        { label: 'Browse the Learning Hub', route: { page: 'learn' }, tone: 'sage' },
        { label: 'Find Support options', route: { page: 'find-support' }, tone: 'sky' },
      ],
    };
  }

  // 3. Diet / food / vitamins
  if (/\b(diet|eat(ing)?|food|vitamin|nutrition|hungry|omega|iron|magnesium|b12|sugar|caffeine|gut|meal|breakfast)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'That’s such a thoughtful question — yes, what and how regularly we eat can play a gentle, meaningful role in energy, focus, and mood! Your brain relies on steady fuel, hydration, and nutrients like omega-3 fatty acids, B-vitamins (including folate and B12), vitamin D, iron, magnesium, and gut-friendly fiber and fermented foods.\n\nOf course, food supports mental health alongside rest, connection, and professional care — it isn’t a cure-all or something to stress over. Even simple staples like oats with peanut butter, beans with tomato and greens, eggs, bananas, or tinned sardines count.\n\nAre you curious about a specific nutrient, feeling low-energy lately, or looking for easy budget-friendly ideas?',
      actions: [
        {
          label: 'Open “Can a Diet Affect How You Feel?”',
          route: { page: 'learn', topicSlug: 'can-a-diet-affect-how-you-feel' },
          tone: 'sage',
        },
        { label: 'Explore eating disorders guide', route: { page: 'learn', topicSlug: 'eating-disorders' }, tone: 'sky' },
      ],
    };
  }

  // 4. Relationships / breakup / family / friends / lonely
  if (/\b(relationship|partner|boyfriend|girlfriend|ex|breakup|heartbreak|friend(ship)?|family|parents|mom|mum|dad|fight|arguing|argument|cheat|trust|toxic|lonely|alone|isolated|rejected)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'Relationship tension, heartbreak, and feeling disconnected can hurt deeply — we’re wired to care about the people around us, so it makes total sense if this feels heavy on your chest.\n\nYou don’t have to figure everything out in one conversation. Sometimes simply naming how you feel (“I felt unheard” or “I’m hurting”) — without blaming yourself for everything — creates a tiny bit of room to breathe.\n\nWould it help to look at our interactive “Pause & Phrase It” communication tool, read about navigating heartbreak and boundaries, or simply talk through whether this is about a friend, partner, or family member?',
      actions: [
        {
          label: 'Navigating Relationship Problems',
          route: { page: 'learn', topicSlug: 'relationship-problems' },
          tone: 'sage',
        },
        {
          label: 'Loneliness & Isolation guide',
          route: { page: 'learn', topicSlug: 'loneliness-and-isolation' },
          tone: 'sky',
        },
      ],
    };
  }

  // 5. Supporting a friend / loved one
  if (/\b(support(ing)?\s+a\s+friend|help(ing)?\s+(my\s+)?(friend|sister|brother|someone|mom|dad|partner)|friend\s+is\s+(sad|depressed|hurting|struggling|anxious))\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'It’s really kind of you to care so deeply about someone in your life. The reassuring news is that you don’t need to be a therapist or have perfect answers — showing up gently, listening without rushing to fix things, and saying “I’m glad you told me” already means a lot.\n\nIt also helps to ask: “Do you want me to just listen right now, or think through next steps together?” And remember to protect your own energy too. (If you’re worried they might be in immediate danger, don’t keep it a secret — involve a trusted adult, emergency services, or a verified helpline right away.)\n\nWould you like to check our guide on what to say and what to skip?',
      actions: [
        {
          label: 'How to Support a Friend',
          route: { page: 'learn', topicSlug: 'supporting-a-friend' },
          tone: 'sage',
        },
        { label: 'Urgent Help resources', route: { page: 'urgent-help' }, tone: 'urgent' },
      ],
    };
  }

  // 6. Panic / anxiety / calm down / breathe / overwhelm
  if (/\b(anxious|anxiety|panic|overwhelm(ed|ing)?|freaking\s+out|scared|nervous|worry|worried|heart\s+racing|can'?t\s+calm\s+down|calm\s+down|breathe|breathing|stress(ed)?|burnout|exam|school|test|application)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text: pick([
        'I hear how much is weighing on you right now, and it makes complete sense to feel stretched thin when everything feels loud at once.\n\nBefore trying to solve the whole list, would you like to try one tiny body reset? Drop your shoulders slightly, let your jaw unclench, and try one slow inhale for 4 counts followed by a longer, softer exhale for 6.\n\nWhen you’re ready, we can unpack just one piece of what’s stressing you — or you can pop into our quiet Self-Care space for guided breathing or the gentle koi pond.',
        'That tight, rushing feeling can be really exhausting. You don’t have to do everything in this exact minute — taking a small pause isn’t falling behind.\n\nTry pressing both feet flat against the floor and quietly noticing three ordinary colors you can see around you. Slow, steady signals help tell your nervous system it can ease off the alarm a notch.\n\nWhat’s feeling like the loudest part of today — one specific deadline or lots of small things piling up?',
      ]),
      actions: [
        { label: 'Open Guided Breathing & Koi Pond', route: { page: 'self-care' }, tone: 'sky' },
        { label: 'Anxiety & Panic guide', route: { page: 'learn', topicSlug: 'anxiety' }, tone: 'sage' },
        { label: 'Stress & Burnout guide', route: { page: 'learn', topicSlug: 'stress-burnout' }, tone: 'sage' },
      ],
    };
  }

  // 7. Sleep
  if (/\b(sleep|insomnia|awake|tired|exhausted|can'?t\s+sleep|nightmare|bedtime|3\s?am|2\s?am|racing\s+thoughts\s+at\s+night)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'Lying awake when all you want is rest can feel so frustrating — and strangely, trying harder to force sleep often wakes our brains right back up.\n\nA gentle option tonight: dim the screen slightly, jot down anything circling your mind (so you don’t have to hold it in memory), or release a thought on our quiet Sky Lantern canvas. Even resting quietly with closed eyes gives your body real recovery.\n\nIf sleeplessness has been going on for several weeks, checking in with a doctor or clinic can also be really helpful. Is it mostly racing thoughts keeping you up, or waking up tired?',
      actions: [
        { label: 'Sleep Difficulties guide', route: { page: 'learn', topicSlug: 'sleep-difficulties' }, tone: 'sage' },
        { label: 'Try the Sky Lantern release', route: { page: 'self-care' }, tone: 'sky' },
      ],
    };
  }

  // 8. Sadness / depression / numb / low / crying / grief
  if (/\b(sad|low|depress(ed|ion)?|empty|numb|crying|cry|hopeless|heavy|down|grief|grieving|lost\s+someone|passed\s+away|miss\s+(him|her|them)|unmotivated|empty)\b/i.test(lower)) {
    const isGrief = /\b(grief|grieving|passed\s+away|funeral|lost\s+(my|a|someone))\b/i.test(lower);
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text: isGrief
        ? 'I’m really sorry you’re carrying a loss. Grief has no neat schedule — it can feel heavy, numb, exhausting, and strangely unpredictable all at once. You don’t have to “be strong” here.\n\nWould you like to share a gentle word about how today has been feeling, or sit quietly with our Grief & Loss guide when you have the energy?'
        : 'Thank you for sharing that. Carrying a heavy, low, or numb feeling takes quiet energy — even when everything looks ordinary from the outside. You’re not weak or broken for feeling this way.\n\nOn heavier days, shrinking the goal down to something tiny (a glass of water, opening a curtain, sending a short text to someone safe) really does count. If this low feeling has lingered for a couple of weeks or more, connecting with a trusted doctor or counselor can be a genuinely steady step.\n\nHas today felt heavier than usual, or has this been building up quietly for a while?',
      actions: [
        {
          label: isGrief ? 'Grief & Loss guide' : 'Depression & Low Mood guide',
          route: { page: 'learn', topicSlug: isGrief ? 'grief-and-loss' : 'depression' },
          tone: 'sage',
        },
        { label: 'Explore Find Support', route: { page: 'find-support' }, tone: 'sky' },
      ],
    };
  }

  // 9. Trauma / past
  if (/\b(trauma|ptsd|flashback|childhood|past\s+keeps|triggered|trigger)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'Thank you for speaking so carefully about something tender. You never have to share any details of what happened here — moving slowly and staying grounded in the present moment matters most.\n\nIf you feel unsettled right now, try gently reminding yourself of today’s date and where you are sitting, or feeling the chair beneath you. Working with a qualified trauma-informed therapist at your own pace can offer steady, safe support when you feel ready.\n\nWould you prefer a calming grounding exercise right now, or a quiet read on trauma-informed healing?',
      actions: [
        { label: '5-4-3-2-1 Grounding & Calm Tools', route: { page: 'self-care' }, tone: 'sky' },
        { label: 'Childhood Trauma & Healing', route: { page: 'learn', topicSlug: 'childhood-trauma' }, tone: 'sage' },
      ],
    };
  }

  // 10. Therapist / human / meetup / founder / cost / community
  if (/\b(therapist|counselor|counsellor|specialist|real\s+person|human|talk\s+to\s+someone|meet\s+up|meetup|whatsapp|community|founder|email|\$10|price|cost|free)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        `Wanting a real human voice is completely natural. Right now, CalmaraHealth’s licensed therapist connections are **Coming Soon** — we don’t list fake therapists or unverified bookings.\n\nIn the meantime, here are three honest ways to connect:\n• **Talk with the founder (peer listening, not therapy):** Online conversations are completely free, and in-person meetups (in a safe public place) are $10. Email ${SITE_CONFIG.founder.email}.\n• **CalmaraHealth WhatsApp Community:** Join peers for supportive, respectful conversation (external platform).\n• **Find Support / Urgent Help:** Browse verified global directories or reach out to a qualified local clinic or doctor.\n\nWould you like to visit our Find Support page to see the full details?`,
      actions: [
        { label: 'Go to Find Support', route: { page: 'find-support' }, tone: 'sage' },
        { label: 'Urgent Help directories', route: { page: 'urgent-help' }, tone: 'urgent' },
      ],
    };
  }

  // 11. Smile / break / bored / capybara / fun
  if (/\b(smile|laugh|break|funny|cheer\s+me\s+up|distract|distraction|amusing|cute|game|play)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'A tiny gentle break sounds very well deserved. Fun reminder from Mosi our capybara: you are essentially a complex, thoughtful houseplant — water, a little daylight, and a snack solve at least 14% of most Tuesdays.\n\nIf you’d like a quiet visual reset, our Self-Care studio has a calm interactive koi pond (the fish happily chase floating petals), poppable “overthinking” bubbles, and our Pause Buddies.',
      actions: [
        { label: 'Visit the Play & Unwind Studio', route: { page: 'self-care' }, tone: 'sky' },
      ],
    };
  }

  // 12. Simple greeting / gratitude
  if (/^(hi|hey|hello|heya|yo|good\s+(morning|afternoon|evening)|howzit|mhoro|sawubona|dumela|habari)[!.,\s]*$/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'Hello! It’s really good to have you here. How is your day treating you so far — light, heavy, or somewhere quietly in between? You’re welcome to write a sentence or two, or pick any prompt if words feel tricky.',
    };
  }

  if (/\b(thank(s|\s+you)|appreciate\s+it|that\s+helped)\b/i.test(lower)) {
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'You’re very welcome — I’m glad even a small piece of this felt helpful. Be gentle with yourself today. I’m here whenever you’d like to explore another topic, pause with a breathing exercise, or find ways to connect with a real person.',
    };
  }

  // 13. Neurodiversity / ADHD / autism / OCD / self-esteem
  if (/\b(adhd|autis(m|tic)|neurodivergent|ocd|intrusive\s+thought|focus|self[\s-]?esteem|body\s+image|confident|ugly|worthless|not\s+good\s+enough|social\s+media)\b/i.test(lower)) {
    const slug = /\b(adhd|autis|neurodivergent|focus)\b/i.test(lower)
      ? 'adhd-and-autism'
      : /\b(ocd|intrusive)\b/i.test(lower)
      ? 'ocd'
      : /\bsocial\s+media\b/i.test(lower)
      ? 'social-media-peace'
      : 'self-esteem-identity';
    const labelMap: Record<string, string> = {
      'adhd-and-autism': 'ADHD & Autism guide',
      ocd: 'OCD guide',
      'social-media-peace': 'Social Media & Peace guide',
      'self-esteem-identity': 'Self-Esteem & Identity guide',
    };
    return {
      id: createMessageId(),
      sender: 'assistant',
      timestamp: formatTime(),
      piiReminder: hasPII,
      text:
        'Thank you for bringing that up — questioning how your mind works or wrestling with harsh inner critics is much more common than people let on.\n\nWhile only a qualified clinician can assess specific conditions, learning in plain, respectful, non-judgmental language is a wonderful starting point. What feels most helpful right now: reading our guide, trying a quick grounding tool, or chatting through one specific moment from your week?',
      actions: [
        { label: labelMap[slug], route: { page: 'learn', topicSlug: slug }, tone: 'sage' },
        { label: 'Explore Self-Care tools', route: { page: 'self-care' }, tone: 'sky' },
      ],
    };
  }

  // 14. Warm, open fallback inviting gentle clarification
  return {
    id: createMessageId(),
    sender: 'assistant',
    timestamp: formatTime(),
    piiReminder: hasPII,
    text: pick([
      'Thank you for putting that into words. Even without every detail, it sounds like it’s worth taking seriously and meeting with kindness.\n\nWould you like to share a tiny bit more about what’s been the hardest part, or would you prefer a practical idea — like a quick grounding exercise, a learning guide (such as stress, relationships, sleep, or food & mood), or a way to talk to a real person?',
      'I’m listening, and I appreciate you checking in. Sometimes it’s hard to know whether we need to vent, learn something comforting, or simply take a quiet breath for sixty seconds.\n\nWhich of those feels closest to what you need right now? And remember, you only ever need to share what feels comfortable.',
    ]),
    actions: [
      { label: 'Explore Learning Hub', route: { page: 'learn' }, tone: 'sage' },
      { label: 'Take a 60-second breather', route: { page: 'self-care' }, tone: 'sky' },
      { label: 'Find human support', route: { page: 'find-support' }, tone: 'sage' },
    ],
  };
}
