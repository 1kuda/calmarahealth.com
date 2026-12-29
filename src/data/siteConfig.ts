import type { EmergencyRegion } from '../types';

/**
 * ============================================================================
 * CALMARAHEALTH — ADMIN-EDITABLE SITE CONFIGURATION
 * ============================================================================
 * A non-technical administrator can update contact details, community links,
 * backend API endpoints, organization placeholders, and locally verified
 * emergency hotlines right here — without touching the rest of the website.
 *
 * IMPORTANT SAFETY NOTE:
 * - Never place secret API keys (OpenAI, Gemini, Anthropic, etc.) in this file.
 *   Always connect the AI chatbot and contact forms through a secure backend.
 * - Never publish unverified phone numbers as live crisis hotlines. Replace
 *   every "[VERIFY BEFORE PUBLISHING]" entry with a number you have personally
 *   confirmed from an official government or recognized health directory.
 * ============================================================================
 */

export const SITE_CONFIG = {
  brandName: 'CalmaraHealth',
  tagline: 'Gentle education, peer connection, and honest pathways to support.',

  // External WhatsApp community link (opens safely in a new tab)
  whatsappCommunityUrl:
    'https://chat.whatsapp.com/FiQpSvcEHIl9X55UUHlhkC?s=cl&p=i&iam=2',

  // Direct founder peer-support contact (while licensed therapists are Coming Soon)
  founder: {
    displayName: 'Albert Kudakwashe Mhondoro',
    email: 'aruekudakwashe@gmail.com',
    onlineFeeLabel: 'Completely free ($0)',
    inPersonFeeLabel: '$10 per meetup',
    locationPlaceholder:
      '[Admin: Add your city/region for in-person public meetups, e.g., Harare / Johannesburg]',
    responseTimePlaceholder:
      '[Admin: Add typical reply window, e.g., Usually replies within 24–48 hours]',
    bioPlaceholder:
      "You are not alone. I mean that sincerely. I started CalmaraHealth because no one should have to wrestle with their own mind in silence. Whatever you're going through right now, you're allowed to reach out, and there is a calm, honest place here for you. Do not be a victim of your own mind in isolation. You don't have to figure it all out at once; we'll take it one step at a time, together. WeAreCalmara.",
  },

  // Editable organization details — do not fabricate staff, registration, or credentials
  organization: {
    legalStatusPlaceholder:
      "To spread Mental Health awareness and support anyone battling the weight of their own mind as this community and website will help you break the stigma and reassure you that you are walking alongside people who care about you.",
    locationPlaceholder: '[Admin: City, Country]',
    generalEmail: 'aruekudakwashe@gmail.com',
    governancePlaceholder:
      '[Admin: List founder, volunteer contributors, or clinical advisors only once confirmed.]',
    lastReviewedDate: 'Updated by site administrator — edit date here',
  },

  /**
   * SECURE BACKEND ENDPOINTS (leave empty until your backend server is deployed)
   * - aiBackendEndpoint: e.g. 'https://api.calmarahealth.org/api/support-chat'
   *   Your server should hold the AI provider key, enforce safety prompts, and
   *   avoid logging personally identifying data.
   * - specialistFormEndpoint: e.g. 'https://api.calmarahealth.org/api/specialist-request'
   *   Your server should validate, rate-limit, and store inquiries securely with consent.
   */
  integrations: {
    aiBackendEndpoint: '',
    specialistFormEndpoint: '',
    // Safe Space vent box (api/safe-space.js). Same-origin Vercel function;
    // uses the project's existing Postgres database. Leave as-is unless moved.
    safeSpaceEndpoint: '/api/safe-space',
    therapistsStatus: 'Coming Soon' as const,
  },

  // Admin-editable local verified services directory placeholder
  localServicesPlaceholder: [
    {
      name: '[Admin: Add verified local community clinic or hospital]',
      detail: 'Add official address, website, and eligibility after local verification.',
    },
    {
      name: '[Admin: Add verified university/school counseling office or NGO]',
      detail: 'Add verified hours, languages offered, and cost (free / low-cost).',
    },
    {
      name: '[Admin: Add verified licensed psychology/counseling directory]',
      detail: 'Link only to official national health or professional regulatory bodies.',
    },
  ],
};

/**
 * Verified global crisis-support directories (maintained by recognized international bodies).
 * These adapt automatically to a visitor's country without inventing phone numbers.
 */
export const VERIFIED_GLOBAL_DIRECTORIES = [
  {
    name: 'Find A Helpline (by ThroughLine)',
    url: 'https://findahelpline.com/',
    description:
      'Search free, confidential crisis and emotional support helplines from vetted local organizations across 130+ countries.',
  },
  {
    name: 'Befrienders Worldwide',
    url: 'https://www.befrienders.org/',
    description:
      'Global directory of volunteer-based emotional support centers offering a safe space to talk in many languages.',
  },
  {
    name: 'IASP Crisis Centres Directory',
    url: 'https://www.iasp.info/resources/Crisis_Centres/',
    description:
      'International Association for Suicide Prevention directory of crisis centers around the world.',
  },
];

/**
 * Configurable regional emergency resource templates.
 * Replace placeholder entries with verified local numbers before live launch.
 */
export const EMERGENCY_REGIONS: EmergencyRegion[] = [
  {
    id: 'global',
    label: 'Anywhere / International',
    emergencyNumber: 'Your country’s official local emergency number',
    emergencyVerified: true,
    helplines: [
      {
        name: 'Find A Helpline (Free Local Lookup)',
        contact: 'Visit findahelpline.com',
        hours: 'Varies by local partner (many are 24/7)',
        notes: 'Automatically shows vetted phone, text, and chat lines for your country.',
        url: 'https://findahelpline.com/',
        isPlaceholder: false,
      },
      {
        name: 'Befrienders Worldwide',
        contact: 'Visit befrienders.org',
        hours: 'Varies by center',
        notes: 'Search confidential emotional support centers by country or language.',
        url: 'https://www.befrienders.org/',
        isPlaceholder: false,
      },
    ],
  },
  {
    id: 'southern-africa',
    label: 'Southern Africa (Configurable)',
    emergencyNumber: '[Admin: Verify official local ambulance/police number]',
    emergencyVerified: false,
    helplines: [
      {
        name: 'South Africa — Local Crisis & Mental Health Line',
        contact: '[Admin: Verify & insert official number, e.g. from findahelpline.com/countries/za]',
        hours: '[Verify hours]',
        notes: 'Confirm directly via Find A Helpline or the official national health body before publishing.',
        url: 'https://findahelpline.com/',
        isPlaceholder: true,
      },
      {
        name: 'Zimbabwe — Local Crisis & Emotional Support Line',
        contact: '[Admin: Verify & insert official number, e.g. from findahelpline.com/countries/zw]',
        hours: '[Verify hours]',
        notes: 'Confirm directly via Find A Helpline or official local health services before publishing.',
        url: 'https://findahelpline.com/',
        isPlaceholder: true,
      },
      {
        name: 'Youth / Child Protection Support Line',
        contact: '[Admin: Verify & insert official national childline number]',
        hours: '[Verify hours]',
        notes: 'For children, teenagers, or concerns about abuse and safety.',
        url: 'https://findahelpline.com/',
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'other-africa',
    label: 'East, West & North Africa (Configurable)',
    emergencyNumber: '[Admin: Verify official local emergency number]',
    emergencyVerified: false,
    helplines: [
      {
        name: 'National Mental Health / Crisis Helpline',
        contact: '[Admin: Add verified helpline number after local check]',
        hours: '[Verify hours]',
        notes: 'Use Find A Helpline below to locate vetted centers by country right now.',
        url: 'https://findahelpline.com/',
        isPlaceholder: true,
      },
      {
        name: 'Nearest Public Hospital Emergency Department',
        contact: 'In-person urgent care',
        hours: 'Typically 24/7 at major hospitals',
        notes: 'Ask a trusted family member, friend, or neighbor to go with you if safe to do so.',
        isPlaceholder: true,
      },
    ],
  },
  {
    id: 'custom-local',
    label: 'My Local Community (Admin Template)',
    emergencyNumber: '[Admin: Insert local emergency number]',
    emergencyVerified: false,
    helplines: [
      {
        name: '[Admin: 24/7 Crisis & Suicide Prevention Line]',
        contact: '[Verify phone / SMS / WhatsApp number]',
        hours: '[Verify hours]',
        notes: '[Add languages, whether toll-free, and official website.]',
        isPlaceholder: true,
      },
      {
        name: '[Admin: Domestic Violence / Abuse Safety Line]',
        contact: '[Verify phone / safe-chat link]',
        hours: '[Verify hours]',
        notes: '[Add safe-browsing note if applicable.]',
        isPlaceholder: true,
      },
    ],
  },
];
