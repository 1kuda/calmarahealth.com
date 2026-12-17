import type { Topic } from '../types';

export const TOPICS_PART_1: Topic[] = [
  {
    slug: 'can-a-diet-affect-how-you-feel',
    title: 'Can a Diet Affect How You Feel?',
    shortTitle: 'Food, Vitamins & Mood',
    category: 'Body & Daily Habits',
    readMinutes: 6,
    featured: true,
    featuredBadge: 'Interactive Guide',
    imageKey: 'foodMood',
    interactiveWidget: 'nutrients',
    contentNote:
      'Gentle note: This guide talks about food and nutrients in an inclusive, non-diet, no-shame way. If you are recovering from disordered eating or feel stressed by food rules, please skip this page or explore it with a trusted clinician.',
    summary:
      'Explore the emerging science of food and mood — including the gut–brain connection, key vitamins and minerals, steady energy, and affordable everyday foods that support your brain.',
    intro: [
      'Yes — what and how regularly we eat can meaningfully influence our energy, focus, sleep, and emotional steadiness. Your brain runs around the clock, and like any hard-working organ, it relies on fuel, hydration, vitamins, minerals, healthy fats, and amino acids to build chemical messengers such as serotonin and dopamine.',
      'Researchers in the field of nutritional psychiatry also study the gut–brain axis: a constant two-way highway linking your digestive tract and your brain. Much of the body’s serotonin is produced in the gut, and nourishing the helpful bacteria living there with fiber-rich and fermented foods supports lower inflammation and calmer signaling.',
      'At the same time, food is not magic and not a cure-all. Mental health is shaped by biology, life experiences, stress, sleep, relationships, and access to resources. Think of regular, nourishing meals as one supportive teammate alongside rest, connection, and professional care when needed — never as something to feel guilty about, especially when budgets or energy are tight.',
    ],
    commonSigns: [
      'Mid-afternoon “crashes,” shakiness, or sudden irritability after skipping meals or relying mainly on sugary snacks.',
      'Persistent fatigue, dizziness, or brain fog (sometimes connected to low iron, vitamin B12, or vitamin D — worth checking with a doctor).',
      'Feeling jittery, restless, or having trouble falling asleep after heavy caffeine or energy drinks.',
      'Noticing sluggish focus when dehydrated — even forgetting to drink plain water across a busy day.',
      'Low appetite when stressed or anxious, or reaching for comfort foods to soothe tough emotions (both are very human responses).',
    ],
    helpfulSteps: [
      'Aim for “steady” rather than “perfect”: eating roughly every 3–5 hours when possible helps keep blood glucose smooth.',
      'Pair slow carbohydrates (oats, wholegrain bread, brown rice, sweet potato) with a little protein or healthy fat (beans, eggs, peanut butter, yogurt, fish).',
      'Add one extra color when you can — leafy greens, tomatoes, oranges, carrots, berries, or cabbage.',
      'Try pairing plant-based iron (like beans or spinach) with vitamin C (orange, lemon, or tomato) to help your body absorb it better.',
      'Watch caffeine gently: switching to water or herbal tea after early afternoon can noticeably ease both anxiety spikes and restless sleep.',
      'Be compassionate about food access and low-energy days: simple staples like beans, peanuts, eggs, tinned sardines, greens, and bananas are nutritional powerhouses.',
    ],
    seekingSupport: [
      'If you feel persistently exhausted, foggy, or low, ask a doctor or clinic about routine blood checks (such as iron, vitamin B12, vitamin D, or thyroid) before buying expensive supplements.',
      'A registered dietitian or qualified healthcare provider can help tailor nutrition safely around allergies, medical conditions, pregnancy, or medications.',
      'If eating feels tightly tied to guilt, fear, restriction, or feeling out of control, specialized support for disordered eating can help gently rebuild peace with food.',
    ],
    sources: [
      {
        label: 'Food and Mood — Food Fact Sheet',
        organization: 'British Dietetic Association (BDA)',
        url: 'https://www.bda.uk.com/resource/food-facts-food-and-mood.html',
      },
      {
        label: 'Omega-3 Fatty Acids for Mood Disorders & Nutritional Psychiatry',
        organization: 'Harvard Health Publishing',
        url: 'https://www.health.harvard.edu/blog/nutritional-psychiatry-your-brain-on-food-201511168626',
      },
      {
        label: 'Food and Mental Health',
        organization: 'Mind (UK Mental Health Charity)',
        url: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/food-and-mental-health/',
      },
      {
        label: '[Placeholder: Local nutrition / community food support directory]',
        organization: 'Add after local verification',
        isPlaceholder: true,
        note: 'Administrators can add local dietitians or affordable community nutrition programs here.',
      },
    ],
    relatedSlugs: ['sleep-difficulties', 'stress-burnout', 'eating-disorders', 'depression'],
  },
  {
    slug: 'relationship-problems',
    title: 'Navigating Relationship Problems & Heartbreak',
    shortTitle: 'Relationship Problems',
    category: 'Relationships & Life',
    readMinutes: 6,
    featured: true,
    featuredBadge: 'Interactive Tool',
    imageKey: 'twoCupsTea',
    interactiveWidget: 'relationships',
    summary:
      'Practical, compassionate guidance for tough conversations, heartbreak, friend breakups, family expectations, boundaries, and noticing when a dynamic is no longer healthy.',
    intro: [
      'Humans are wired for connection — which is why tension with a partner, close friend, or family member can ache in your whole body. Conflict itself does not mean a relationship is broken; what matters most is whether both people feel safe, heard, and willing to repair.',
      'Heartbreak, growing apart from a childhood friend, feeling misunderstood by parents or elders, or navigating unclear “mixed signals” all carry real grief. It is completely valid to hurt deeply over a relationship change, even when others tell you to “just move on.”',
      'At the same time, healthy relationships are built on mutual respect, trust, and freedom to be yourself. If a relationship makes you walk on eggshells, isolates you from people you love, or involves threats, humiliation, or physical harm, that is not ordinary conflict — you deserve safety and support.',
    ],
    commonSigns: [
      'Having the exact same argument on repeat without either person feeling genuinely heard.',
      'Swallowing your true feelings to “keep the peace,” then feeling resentful or exhausted afterward.',
      'Constantly checking your phone for reassurance or worrying that you are “too much” or “not enough.”',
      'Feeling drained, anxious, or smaller after almost every interaction with someone.',
      'After a breakup: waves of sadness, anger, relief, or longing that swing unexpectedly — even in the same afternoon.',
    ],
    helpfulSteps: [
      'Take a structured pause when tempers run hot: agree to step away for 20–30 minutes to calm down and come back at a specific time.',
      'Use gentle “I” statements focused on one specific moment instead of sweeping labels like “you always” or “you never.”',
      'Listen to understand, not just to build your next reply — try repeating back what you heard before adding your side.',
      'During heartbreak, protect your healing space: muting an ex or old chat for a while is healthy care, not immaturity.',
      'Check for the “green flags” of repair: Can both people apologize without blame-shifting? Are boundaries respected without punishment?',
    ],
    seekingSupport: [
      'Talk openly with a grounded friend, mentor, or trusted family member who can reflect honesty with kindness.',
      'A qualified counselor or relationship therapist can teach practical communication and boundary skills for individuals, couples, or families.',
      'If a relationship involves emotional abuse, coercion, stalking, or physical violence, please reach out confidentially to a trusted person or verified local safety helpline.',
    ],
    reachOutSooner:
      'If you ever feel unsafe with a partner, family member, or someone you live with, visit our Urgent Help page for verified confidential support directories right away.',
    sources: [
      {
        label: 'Mental Wellbeing & Connecting with Others',
        organization: 'NHS (UK National Health Service)',
        url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/',
      },
      {
        label: 'Helping Someone & Relationships Information',
        organization: 'Mind (UK Mental Health Charity)',
        url: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/',
      },
      {
        label: '[Placeholder: Verified local domestic safety & family counseling line]',
        organization: 'Add after local verification',
        isPlaceholder: true,
      },
    ],
    relatedSlugs: ['loneliness-and-isolation', 'grief-and-loss', 'self-esteem-identity', 'supporting-a-friend'],
  },
  {
    slug: 'depression',
    title: 'Depression and Persistent Low Mood',
    shortTitle: 'Depression & Low Mood',
    category: 'Mood & Emotions',
    readMinutes: 5,
    summary:
      'Understanding the difference between passing sadness and ongoing low mood, what signs people sometimes notice, and gentle paths toward real support.',
    intro: [
      'Everyone feels sad, disappointed, or flat from time to time — especially after hard events. Depression (and persistent low mood) lasts longer and tends to sit heavier, affecting how a person thinks, sleeps, eats, moves, and feels about themselves and the future.',
      'Depression does not look the same on everyone. Some people feel tearful or deeply hopeless; others feel strangely numb, irritable, exhausted, or able to keep smiling in public while quietly running on empty at home.',
      'Depression is a real health condition — never a sign of weakness, laziness, or lacking gratitude. With appropriate support, understanding, and care tailored to the person, many people find meaningful relief.',
    ],
    commonSigns: [
      'A low, heavy, empty, or unusually irritable mood lasting most days for two weeks or more.',
      'Losing interest or enjoyment in hobbies, music, friends, or activities that usually matter to you.',
      'Deep fatigue or feeling like ordinary tasks (showering, replying to a message) take enormous effort.',
      'Changes in sleep (sleeping far more than usual or struggling to fall/stay asleep) or appetite.',
      'Harsh self-criticism, heavy guilt, hopelessness, or trouble concentrating and making decisions.',
    ],
    helpfulSteps: [
      'Shrink tasks down to the smallest version: washing your face instead of a full routine, or stepping outside for two minutes of daylight.',
      'Try not to isolate completely — even sending a brief “thinking of you” text keeps a small bridge open.',
      'Notice the harsh inner narrator and gently remind yourself that low mood colors thoughts darker than reality.',
      'Focus gently on basics: a little water, a simple meal, and a steady wake time when possible.',
    ],
    seekingSupport: [
      'Start with a trusted primary care doctor or local clinic — they can listen, rule out physical causes of low mood (like anemia or thyroid changes), and discuss options.',
      'Evidence-based talking therapies (such as cognitive behavioral therapy or interpersonal therapy) help many people build tools and process what they carry.',
      'For some people, a qualified clinician may discuss medication alongside therapy and lifestyle support.',
    ],
    reachOutSooner:
      'If low mood brings thoughts of wishing you were not here or hurting yourself, please tell someone you trust or visit our Urgent Help page right away.',
    sources: [
      {
        label: 'Depressive Disorder (Depression) — Fact Sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/depression',
      },
      {
        label: 'Depression Health Topic',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/topics/depression',
      },
      {
        label: 'Clinical Depression Overview',
        organization: 'NHS',
        url: 'https://www.nhs.uk/mental-health/conditions/depression-in-adults/overview/',
      },
    ],
    relatedSlugs: ['anxiety', 'sleep-difficulties', 'can-a-diet-affect-how-you-feel', 'grief-and-loss'],
  },
  {
    slug: 'anxiety',
    title: 'Anxiety, Panic Attacks, Phobias & Social Anxiety',
    shortTitle: 'Anxiety & Panic',
    category: 'Mood & Emotions',
    readMinutes: 5,
    summary:
      'Why your body’s alarm system sometimes fires too loudly, how everyday worry differs from anxiety disorders and panic, and calming ways to respond.',
    intro: [
      'Anxiety is your body’s built-in smoke alarm — designed to keep you alert when danger is real. It becomes exhausting when that alarm starts ringing at burnt toast, ordinary conversations, uncertain futures, or seemingly out of nowhere.',
      'Anxiety shows up in several ways. Generalized anxiety involves persistent, hard-to-quiet worry about many areas of life. Social anxiety centers on intense fear of being judged, embarrassed, or rejected around others. Phobias involve strong fear tied to a specific thing or situation (such as heights, needles, or enclosed spaces).',
      'Panic attacks are sudden surges of intense fear or physical discomfort that peak quickly. Even though they can feel frightening — like losing control or having trouble catching your breath — panic attacks do pass, and support can help make them far less overwhelming.',
    ],
    commonSigns: [
      'Racing thoughts, expecting the worst-case scenario, or feeling stuck in “what if?” loops.',
      'Physical tension: a fast heartbeat, tight chest, butterflies or nausea, sweating, shaking, or dizziness.',
      'Avoiding classes, social gatherings, phone calls, or places because the worry feels too big.',
      'Restlessness, difficulty concentrating, or feeling constantly “on edge.”',
      'Replaying past conversations repeatedly, searching for mistakes.',
    ],
    helpfulSteps: [
      'During a surge of panic, anchor to your body first: slow your exhale, press your feet into the ground, or name five things you can see.',
      'Gently ask: “What is the actual evidence right now? What is one calmer, more realistic possibility?”',
      'Notice gentle avoidance — taking tiny, supported steps toward avoided situations (at your own pace) helps retrain the alarm.',
      'Cut back slightly on caffeine, energy drinks, and late-night doomscrolling, which can mimic or amplify anxiety sensations.',
    ],
    seekingSupport: [
      'If chest pain or severe shortness of breath is new or sudden, always check with a medical professional to rule out physical causes.',
      'Therapies such as CBT and gentle, guided exposure approaches are widely used and effective for anxiety, panic, social anxiety, and phobias.',
      'A doctor or psychiatrist can discuss whether medication might be a helpful part of care for your situation.',
    ],
    sources: [
      {
        label: 'Anxiety Disorders — Fact Sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders',
      },
      {
        label: 'Anxiety Disorders',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
      },
      {
        label: 'Anxiety, Fear and Panic',
        organization: 'NHS',
        url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anxiety-fear-panic/',
      },
    ],
    relatedSlugs: ['stress-burnout', 'ocd', 'sleep-difficulties', 'academic-pressure'],
  },
  {
    slug: 'stress-burnout',
    title: 'Stress, Burnout & Adjustment Difficulties',
    shortTitle: 'Stress & Burnout',
    category: 'Stress & Trauma',
    readMinutes: 4,
    summary:
      'Spotting the signs of chronic overload before you hit empty, adjusting to big life changes, and rebuilding genuine rest.',
    intro: [
      'Short bursts of stress can help you focus for a presentation or catch a bus. Chronic stress happens when demands keep piling up for weeks or months with too little relief, leaving your mind and body permanently switched to “high alert.”',
      'Burnout is a state of deep physical, emotional, and mental exhaustion — often tied to work, school, or heavy caregiving — where people feel drained, detached, or convinced nothing they do is enough. Adjustment difficulties happen when a big change (moving cities, starting a new school, losing a job, or a family shift) hits harder or lingers longer than expected.',
      'Feeling burnt out is not a personal failure; it is very often a sign of carrying too much for too long with too little support.',
    ],
    commonSigns: [
      'Waking up tired even after a full night of sleep, accompanied by headaches, tight shoulders, or upset stomach.',
      'Feeling cynical, numb, unusually snappy, or detached from studies, work, or people you care about.',
      'Struggling to start small tasks, procrastinating out of overwhelm, or feeling foggy.',
      'Crying more easily than usual or feeling strangely unable to feel much at all.',
    ],
    helpfulSteps: [
      'Sort your list ruthlessly: what truly must happen today, what can wait, and what can be dropped or shared?',
      'Build real micro-breaks away from screens — scrolling social media does not give an overloaded brain true rest.',
      'During big life transitions, hold onto one or two familiar small routines (a favorite morning drink, a weekly call home).',
      'Ask for practical help early — extensions, lighter shifts, or sharing chores — rather than waiting for collapse.',
    ],
    seekingSupport: [
      'Speak with a supervisor, teacher, school counselor, or trusted mentor if structural workload is driving burnout.',
      'A healthcare provider or therapist can help distinguish burnout from depression or anxiety and help rebuild sustainable habits.',
    ],
    sources: [
      {
        label: 'Stress — Questions and Answers',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/questions-and-answers/item/stress',
      },
      {
        label: 'I’m So Stressed Out! Fact Sheet',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/publications/so-stressed-out-fact-sheet',
      },
    ],
    relatedSlugs: ['academic-pressure', 'anxiety', 'sleep-difficulties', 'social-stressors'],
  },
  {
    slug: 'childhood-trauma',
    title: 'Childhood Trauma, ACEs & Trauma-Informed Healing',
    shortTitle: 'Childhood Trauma & ACEs',
    category: 'Stress & Trauma',
    readMinutes: 5,
    contentNote:
      'Gentle note: This page speaks broadly and without graphic details about difficult childhood experiences. Take breaks, pause, or switch to a grounding exercise whenever you need.',
    summary:
      'How early adversity can shape a developing nervous system, why survival habits make sense, and how safe, trauma-informed healing works.',
    intro: [
      'Adverse Childhood Experiences (ACEs) is a term researchers use for potentially stressful or distressing events during childhood — such as emotional neglect, abuse, losing a caregiver, instability at home, or witnessing violence. Other experiences like bullying, discrimination, or severe poverty can leave similar marks.',
      'When a young person grows up without steady safety or comfort, their brain and body wisely adapt to survive — becoming hyper-alert, overly self-reliant, quick to please others, or used to shutting feelings down. Later in life, those old survival habits can feel tiring even after the danger has passed.',
      'Having a hard childhood does not decide your destiny. Brains remain capable of learning safety and forming healthy bonds throughout life. Trauma-informed care recognizes “what happened to you?” rather than “what is wrong with you?” and prioritizes choice, trust, pacing, and emotional safety.',
    ],
    commonSigns: [
      'Difficulty trusting others, fearing sudden abandonment, or feeling tense when someone raises their voice.',
      'Harsh inner shame — carrying a lingering feeling of being responsible for things you could not control as a child.',
      'Strong emotional reactions to seemingly small reminders, or feeling disconnected and “far away” from yourself.',
      'Strong people-pleasing, difficulty naming your own needs, or feeling on guard even in calm places.',
    ],
    helpfulSteps: [
      'Move slowly — healing does not require forcing yourself to remember or retell everything at once.',
      'Practice small everyday choices (what to eat, when to rest, when to leave a room) to rebuild a felt sense of agency.',
      'Spend time around steady, predictable people and environments where your “no” is respected.',
      'Meet old survival habits with curiosity and compassion: they worked hard to protect a younger version of you.',
    ],
    seekingSupport: [
      'Look for a qualified trauma-informed therapist who lets you set the pace and builds grounding skills before exploring painful memories.',
      'If you are a young person currently experiencing harm or neglect, please reach out to a safe adult (teacher, relative, nurse) or a verified child-protection helpline.',
    ],
    sources: [
      {
        label: 'About Adverse Childhood Experiences (ACEs)',
        organization: 'Centers for Disease Control and Prevention (CDC)',
        url: 'https://www.cdc.gov/aces/about/index.html',
      },
      {
        label: 'Coping with Traumatic Events',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/topics/coping-with-traumatic-events',
      },
    ],
    relatedSlugs: ['ptsd-complex-trauma', 'relationship-problems', 'self-esteem-identity', 'life-stages'],
  },
  {
    slug: 'ptsd-complex-trauma',
    title: 'PTSD and Complex Trauma',
    shortTitle: 'PTSD & Complex Trauma',
    category: 'Stress & Trauma',
    readMinutes: 5,
    contentNote:
      'Gentle note: Discusses trauma responses in calm, non-graphic terms. If you feel unsettled, use the grounding tool in Self-Care or step away anytime.',
    summary:
      'Understanding why the body sometimes replays past danger, how complex trauma relates to prolonged hardship, and compassionate, evidence-based paths to recovery.',
    intro: [
      'Post-Traumatic Stress Disorder (PTSD) can develop after experiencing or witnessing a deeply frightening or threatening event — such as an accident, violence, disaster, or sudden loss. Complex PTSD (often linked with complex trauma) can follow prolonged or repeated traumatic experiences where escape felt difficult or impossible.',
      'When trauma is not yet processed, the brain can file the memory as if it is happening right now instead of safely in the past. That is why a sound, scent, date, or tone of voice can suddenly spark intense fear, nightmares, or shutting down.',
      'Everyone responds differently after frightening events; having trauma symptoms is a human nervous-system response, not weakness. Specialized, gentle care helps many people regain a strong sense of safety and freedom.',
    ],
    commonSigns: [
      'Intrusive memories, distressing dreams, or moments where the past briefly feels vividly present (flashbacks).',
      'Avoiding places, conversations, crowds, or thoughts connected to what happened.',
      'Feeling constantly watchful, startled by sudden noises, irritable, or struggling to sleep.',
      'Persistent guilt, numbness, trouble feeling close to others, or feeling disconnected from the world.',
    ],
    helpfulSteps: [
      'Remind yourself gently of the present moment: state today’s date, where you are sitting, and three things in the room.',
      'Keep grounding tools handy — a cool glass of water, a textured object, a calm playlist, or the 5-4-3-2-1 exercise.',
      'Protect gentle, predictable routines around meals, light, and rest.',
      'Give yourself permission to say no to graphic news, movies, or conversations that spike distress.',
    ],
    seekingSupport: [
      'Evidence-based trauma therapies (such as trauma-focused CBT or EMDR) are delivered by trained professionals at a careful, collaborative pace.',
      'A qualified doctor can also talk through supportive options if severe sleep disruption or anxiety is making daily life overwhelming.',
    ],
    sources: [
      {
        label: 'Post-Traumatic Stress Disorder (PTSD) — Fact Sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/post-traumatic-stress-disorder',
      },
      {
        label: 'Post-Traumatic Stress Disorder',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/topics/post-traumatic-stress-disorder-ptsd',
      },
    ],
    relatedSlugs: ['childhood-trauma', 'anxiety', 'sleep-difficulties', 'social-stressors'],
  },
  {
    slug: 'grief-and-loss',
    title: 'Grief and Loss',
    shortTitle: 'Grief & Loss',
    category: 'Mood & Emotions',
    readMinutes: 4,
    summary:
      'Making room for the messy, non-linear waves of grief — whether after losing a loved one, a home, health, or an important chapter of life.',
    intro: [
      'Grief is the natural human response to losing someone or something you loved or relied on. While we most often associate grief with the death of a loved one, people also grieve broken relationships, illness or changed abilities, moving away from home, lost opportunities, or beloved pets.',
      'Grief rarely moves in neat, tidy stages. Instead, it often arrives in unpredictable waves — calm one morning, knocked sideways by a song, smell, or holiday the next. Relief, anger, numbness, guilt, and even sudden laughter can all sit alongside deep sorrow.',
      'There is no official deadline for grieving. Over time, life slowly grows new space around the loss, even while love and memory remain.',
    ],
    commonSigns: [
      'Deep aching sadness, yearning, numbness, shock, or unexpected flashes of anger or guilt.',
      'Physical exhaustion, tight chest, headaches, appetite shifts, or foggy forgetfulness (“grief brain”).',
      'Feeling out of step with a busy world that keeps moving while yours paused.',
      'Waves of emotion returning sharply on anniversaries, birthdays, or ordinary quiet evenings.',
    ],
    helpfulSteps: [
      'Drop the pressure to “be strong” for everyone else all the time — give yourself safe pockets to feel honestly.',
      'Honor your loss in whatever small way feels meaningful to you: a journal letter, cooking their dish, lighting a candle, or sharing stories.',
      'Accept simple practical help (a meal dropped off, errands, sitting together quietly).',
      'Be gentle with major life decisions while grief is very raw, when you have the choice to wait.',
    ],
    seekingSupport: [
      'Grief support groups connect you with people who truly understand without needing tidy explanations.',
      'If grief feels completely overwhelming for a long stretch and prevents you from caring for yourself or finding any footing, a bereavement counselor or doctor can walk beside you.',
    ],
    sources: [
      {
        label: 'Get Help with Grief After Bereavement or Loss',
        organization: 'NHS',
        url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/grief-bereavement-loss/',
      },
      {
        label: 'Coping with Bereavement',
        organization: 'Mind (UK Mental Health Charity)',
        url: 'https://www.mind.org.uk/information-support/guides-to-support-and-services/bereavement/',
      },
    ],
    relatedSlugs: ['depression', 'relationship-problems', 'loneliness-and-isolation', 'supporting-a-friend'],
  },
  {
    slug: 'loneliness-and-isolation',
    title: 'Loneliness & Social Isolation',
    shortTitle: 'Loneliness & Isolation',
    category: 'Relationships & Life',
    readMinutes: 4,
    summary:
      'Why you can feel lonely even in a crowded room, letting go of the shame around it, and rebuilding meaningful connection slowly.',
    intro: [
      'Being alone and feeling lonely are not the same thing. Solitude can feel peaceful and restoring; loneliness is the painful gap between the connection you crave and the connection you currently have. You can feel deeply lonely inside a busy school, noisy house, or crowded city.',
      'Because loneliness often carries quiet embarrassment, people tend to hide it — which only deepens the isolation. In reality, loneliness is one of the most common human experiences, especially during moves, new schools, grief, illness, or life transitions.',
      'Think of loneliness like thirst: not proof that something is unlovable about you, just your nervous system gently signaling a genuine human need for belonging.',
    ],
    commonSigns: [
      'Feeling unseen, misunderstood, or like you have to perform a version of yourself to fit in.',
      'Pulling back from invitations because reaching out feels exhausting or scary.',
      'Scrolling online hoping to feel closer to others, yet leaving more drained afterward.',
      'Longing for even one person you can speak honestly with without pretense.',
    ],
    helpfulSteps: [
      'Start with low-pressure “everyday micro-connections”: a warm smile at a neighbor, thanking a shopkeeper, or chatting briefly with a classmate.',
      'Join repeated shared spaces (a club, volunteer project, study group, sport, choir, or faith/community group) — friendship grows naturally through familiar faces.',
      'Be the one to send a tiny invitation: “Want to grab a walk or coffee this week?” Many others are secretly hoping someone asks.',
      'Practice befriending your own company too — taking yourself to a library, park, or quiet hobby with kindness.',
    ],
    seekingSupport: [
      'Join welcoming peer spaces like the CalmaraHealth community group (remembering peer spaces complement, not replace, professional support).',
      'If fear of judgment or low mood keeps pulling you back from people, a counselor can help gently build confidence and steady steps forward.',
    ],
    sources: [
      {
        label: 'Social Isolation and Loneliness',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/teams/social-determinants-of-health/demographic-change-and-healthy-ageing/social-isolation-and-loneliness',
      },
      {
        label: 'Loneliness — Feeling Lonely',
        organization: 'NHS',
        url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/feeling-lonely/',
      },
    ],
    relatedSlugs: ['relationship-problems', 'anxiety', 'social-media-peace', 'life-stages'],
  },
  {
    slug: 'self-esteem-identity',
    title: 'Self-Esteem, Body Image & Identity',
    shortTitle: 'Self-Esteem & Identity',
    category: 'Relationships & Life',
    readMinutes: 4,
    summary:
      'Building steadier self-respect beyond filtered comparisons, learning body neutrality, and giving yourself room to discover who you are.',
    intro: [
      'Self-esteem is the quiet baseline story you tell yourself about your worth. Body image is how you see and feel about your physical body. Identity is the layered, evolving mix of your values, culture, heritage, interests, gender, beliefs, and roles in the world.',
      'All three are heavily shaped by early messages, family, culture, and today’s constant stream of edited online images. It is completely normal for your sense of self to shift as you grow — especially during adolescence and young adulthood, or after big life changes.',
      'You do not have to force sudden “I love everything about myself!” positivity. Self-compassion and body neutrality — treating yourself with basic respect and appreciating what your body lets you experience — are often much more honest and lasting.',
    ],
    commonSigns: [
      'Brushing off genuine compliments while magnifying small mistakes for days.',
      'Constantly measuring your body, grades, skin, accent, or achievements against people online.',
      'Avoiding photos, mirrors, or new opportunities out of fear of not measuring up.',
      'Feeling torn between who you genuinely are and who others expect you to be.',
    ],
    helpfulSteps: [
      'Curate your feeds: unfollow or mute accounts that reliably leave you feeling inadequate, and follow diverse, real human voices.',
      'Try the “friend test”: notice your inner self-talk and ask whether you would ever speak that harshly to someone you care about.',
      'Keep a small “proof of effort” note — moments you showed kindness, resilience, curiosity, or courage (not only trophies).',
      'Give yourself permission to be a work in progress; identity is allowed to evolve.',
    ],
    seekingSupport: [
      'Spend time with inclusive communities, mentors, and friends who value your character and warmth.',
      'A counselor can offer a non-judgmental space to unpack harsh self-criticism, cultural tension, or questions about identity.',
    ],
    sources: [
      {
        label: 'Raising Low Self-Esteem',
        organization: 'NHS',
        url: 'https://www.nhs.uk/mental-health/self-help/tips-and-support/raise-low-self-esteem/',
      },
      {
        label: 'Self-Esteem Information & Support',
        organization: 'Mind (UK Mental Health Charity)',
        url: 'https://www.mind.org.uk/information-support/types-of-mental-health-problems/self-esteem/',
      },
    ],
    relatedSlugs: ['social-media-peace', 'eating-disorders', 'social-stressors', 'academic-pressure'],
  },
  {
    slug: 'sleep-difficulties',
    title: 'Sleep Difficulties',
    shortTitle: 'Sleep Difficulties',
    category: 'Body & Daily Habits',
    readMinutes: 4,
    summary:
      'Why sleep and mental health tug closely on one another, gentle wind-down habits, and when to speak with a clinician about ongoing insomnia.',
    intro: [
      'Sleep and emotional health walk hand in hand. Worry, grief, or stress can keep your brain spinning at midnight; in turn, poor sleep makes the next day’s feelings sharper, lowers patience, and clouds memory and focus.',
      'Everyone has an occasional restless night — especially before exams or travel. Ongoing sleep difficulties (like insomnia, waking repeatedly, or sleeping many hours yet still feeling exhausted) deserve gentle care rather than frustration.',
      'Ironically, trying harder to force sleep usually wakes the brain up more. Calm, predictable wind-down cues work much better than watching the clock.',
    ],
    commonSigns: [
      'Lying awake with racing thoughts for a long time after getting into bed.',
      'Waking up in the early hours and struggling to drift back off.',
      'Waking up feeling unrefreshed, heavy, or relying heavily on caffeine to get through the day.',
      'Starting to dread bedtime because you expect another frustrating night.',
    ],
    helpfulSteps: [
      'Anchor your wake-up time as consistently as possible, and step into natural morning light soon after waking.',
      'Do a 3-minute “brain dump” on paper an hour before bed so your mind knows tomorrow’s tasks are safely parked.',
      'Keep your sleeping space as dark, quiet, and comfortable as your setting allows, and turn bright screens away before sleep.',
      'If you have been tossing and turning for around 20–30 minutes, get up briefly, sit in dim light, and read something calm until you feel sleepy again.',
      'Even quiet resting with closed eyes gives your body real recovery — release the panic about the exact hour.',
    ],
    seekingSupport: [
      'Speak with a doctor if sleep trouble lasts several weeks, involves loud gasping/snoring, or severely affects daytime safety.',
      'Cognitive Behavioral Therapy for Insomnia (CBT-I) is a widely recommended, non-medication first-line approach for chronic insomnia.',
    ],
    sources: [
      {
        label: 'Insomnia & Better Sleep Advice',
        organization: 'NHS',
        url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/',
      },
      {
        label: 'Sleep Problems and Mental Health',
        organization: 'Mind (UK Mental Health Charity)',
        url: 'https://www.mind.org.uk/information-support/types-of-mental-health-problems/sleep-problems/',
      },
    ],
    relatedSlugs: ['can-a-diet-affect-how-you-feel', 'anxiety', 'stress-burnout', 'social-media-peace'],
  },
  {
    slug: 'substance-use-recovery',
    title: 'Substance Use and Recovery',
    shortTitle: 'Substance Use & Recovery',
    category: 'Body & Daily Habits',
    readMinutes: 5,
    contentNote:
      'Gentle note: Written without judgment or graphic detail. You deserve compassion and safe support regardless of where you are in your relationship with alcohol or other substances.',
    summary:
      'A stigma-free look at why people turn to alcohol or substances to cope, signs use may be becoming harmful, and safe, respectful recovery pathways.',
    intro: [
      'Many people first use alcohol, nicotine, or other substances out of curiosity, social pressure, or a very human wish to quiet pain, stress, trauma, or sleeplessness. Over time, what began as brief relief can become harder to control and start creating deeper emotional, physical, or relationship strain.',
      'Substance use challenges are a health issue, not a moral flaw or character defect. Shame tends to push people deeper into secrecy, while honest, compassionate support opens the door to safer choices and recovery.',
      'Recovery looks different for everyone — and setbacks can be a learning step rather than the end of the road. With medical guidance when needed, counseling, and steady community, real change is possible.',
    ],
    commonSigns: [
      'Using more than you planned, or finding it harder to cut back or stop than you expected.',
      'Relying on a substance to get through stress, numb feelings, socialize, or fall asleep.',
      'Spending large amounts of time or money obtaining, using, or recovering from substances.',
      'Noticing strain on school, work, health, or relationships, or pulling away from trusted people to hide use.',
    ],
    helpfulSteps: [
      'Start with one honest, low-shame check-in with yourself or someone you trust about what the substance is trying to help you cope with.',
      'Build gentle alternative routines for high-stress times of day (a walk, calling a friend, eating regularly, or grounding exercises).',
      'Be careful about stopping heavy alcohol or certain sedatives abruptly on your own — sudden withdrawal can be medically dangerous and should be supported by a doctor.',
    ],
    seekingSupport: [
      'A primary care doctor or clinic can talk confidentially about safe withdrawal, harm reduction, and evidence-based treatment options.',
      'Counseling (including support for any co-occurring anxiety, depression, or trauma) and peer recovery groups offer steady companionship.',
    ],
    reachOutSooner:
      'If someone is unresponsive, struggling to breathe, having a seizure, or at risk of overdose or severe withdrawal, seek local emergency medical help immediately.',
    sources: [
      {
        label: 'Substance Use and Mental Health',
        organization: 'National Institute of Mental Health (NIMH)',
        url: 'https://www.nimh.nih.gov/health/topics/substance-use-and-mental-health',
      },
      {
        label: 'Drugs and Mental Health / Substance Use',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/health-topics/drugs-psychoactive',
      },
      {
        label: '[Placeholder: Verified local addiction & recovery support line]',
        organization: 'Add after local verification',
        isPlaceholder: true,
      },
    ],
    relatedSlugs: ['stress-burnout', 'childhood-trauma', 'depression', 'supporting-a-friend'],
  },
];
