import type { NutrientItem, RelationshipReframe } from '../types';

/**
 * Evidence-informed nutrient reference grounded in public-health guidance
 * from Harvard Health (nutritional psychiatry), the British Dietetic
 * Association (BDA "Food and Mood"), and NHS / Mind UK educational pages.
 * Remember: food supports overall wellbeing alongside — not instead of — care.
 */
export const NUTRIENTS: NutrientItem[] = [
  {
    id: 'omega-3',
    name: 'Omega-3 Fatty Acids',
    group: 'Healthy fats',
    accent: 'sky',
    shortRole: 'Supports brain cell structure & calms excess inflammation',
    whyItMatters:
      'Your brain is rich in healthy fats. Omega-3 fatty acids — especially EPA and DHA found in oily fish — help build flexible brain cell membranes and have anti-inflammatory effects that researchers study in connection with mood stability and lower risk of depression.',
    everydayFoods: ['Salmon, mackerel, sardines, herring', 'Walnuts', 'Chia seeds & ground flaxseeds', 'Canola or olive oil in moderation'],
    africanAndBudgetFriendly: ['Tinned sardines or pilchards', 'Kapenta & dried small oily fish', 'Roasted flax or chia stirred into porridge'],
    smartTip: 'Even two modest servings of oily fish a week (or a small daily spoonful of ground flaxseed or walnuts) adds steady omega-3 support.',
    cautionNote: 'Speak with a doctor before taking high-dose omega-3 supplements, especially if you live with bipolar disorder or take blood thinners.',
  },
  {
    id: 'b-vitamins',
    name: 'B-Vitamins (B6, Folate & B12)',
    group: 'Vitamins',
    accent: 'sage',
    shortRole: 'Helps turn food into brain energy & mood messengers',
    whyItMatters:
      'B-vitamins help the body produce neurotransmitters like serotonin and dopamine and keep nerve cells working smoothly. Low levels of folate (B9), B12, thiamin (B1), or niacin (B3) are linked with tiredness, low mood, irritability, and “brain fog.”',
    everydayFoods: ['Spinach, kale & leafy greens (folate)', 'Chickpeas, lentils & beans', 'Eggs, milk, yogurt, fish & poultry (B12 & B6)', 'Bananas & wholegrain fortified cereals'],
    africanAndBudgetFriendly: ['Covo, rape, morogo, sukuma wiki or spinach', 'Sugar beans, cowpeas & groundnuts', 'Boiled eggs & fortified maize/oat cereals', 'Small amounts of yeast extract on toast'],
    smartTip: 'Vitamin B12 comes almost exclusively from animal foods or fortified products — people eating vegan or mostly plant-based diets often benefit from checking B12 with a healthcare professional.',
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D',
    group: 'The “sunshine” vitamin',
    accent: 'clay',
    shortRole: 'Linked with mood regulation, nerve health & energy',
    whyItMatters:
      'There are vitamin D receptors in areas of the brain involved in mood regulation. Low vitamin D can contribute to low energy and low mood, especially in people who spend most days indoors, live through darker winters, or have darker skin tones (which need more sunlight to make the same amount).',
    everydayFoods: ['Oily fish (sardines, mackerel, salmon)', 'Egg yolks', 'Fortified milk, plant milks & cereals', 'Safe, brief outdoor daylight on skin'],
    africanAndBudgetFriendly: ['10–15 minutes of gentle morning outdoor sunlight (avoiding sunburn)', 'Tinned sardines & whole eggs', 'Fortified margarine or dairy'],
    smartTip: 'If you feel persistently exhausted or low, a simple blood test through a doctor or clinic can check whether you are actually low before guessing on supplements.',
  },
  {
    id: 'iron',
    name: 'Iron',
    group: 'Minerals',
    accent: 'clay',
    shortRole: 'Carries oxygen to the brain to fight fatigue & sluggishness',
    whyItMatters:
      'Iron helps red blood cells carry oxygen around your body. When iron is too low (iron-deficiency anemia), people commonly feel weak, drained, unfocused, dizzy, or flat — feelings that are easy to mistake for purely emotional burnout.',
    everydayFoods: ['Lean red meat, poultry & fish', 'Lentils, kidney beans & chickpeas', 'Dark leafy greens', 'Pumpkin seeds & fortified breakfast cereals'],
    africanAndBudgetFriendly: ['Beans & lentils paired with tomato or orange', 'Cooked dark greens (spinach, amaranth, pumpkin leaves)', 'Liver or lean meat in modest amounts', 'Baobab fruit powder (rich in vitamin C to boost absorption!)'],
    smartTip: 'Pair plant-based iron (like beans or spinach) with vitamin C (orange, lemon, tomato, or bell pepper) to boost absorption — and try not to drink strong black tea or coffee right at the exact same moment as an iron-rich meal.',
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    group: 'Minerals',
    accent: 'sage',
    shortRole: 'Supports calm nerve signaling & restful muscle relaxation',
    whyItMatters:
      'Magnesium plays a role in hundreds of body processes, including nerve communication, stress-response regulation, memory, and relaxing tense muscles at the end of the day.',
    everydayFoods: ['Pumpkin seeds, sunflower seeds & almonds', 'Peanuts & peanut butter', 'Oats & brown rice', 'Spinach, black beans, avocado & dark chocolate'],
    africanAndBudgetFriendly: ['Roasted peanuts or natural peanut butter (dovi)', 'Oat porridge or sorghum/millet grains', 'Avocados & roasted pumpkin seeds (manhanga)', 'Cooked beans and leafy greens'],
    smartTip: 'A spoonful of peanut butter stirred into warm oats or sliced banana is a classic, affordable magnesium-rich comfort snack.',
  },
  {
    id: 'gut-brain',
    name: 'Gut-Friendly Fiber & Ferments',
    group: 'Gut–brain axis',
    accent: 'sky',
    shortRole: 'Nourishes the microbiome that “talks” directly to your brain',
    whyItMatters:
      'Your gut and brain stay in constant two-way communication via nerves (including the vagus nerve) and chemical messengers — in fact, the majority of the body’s serotonin is produced in the gut. Beneficial gut bacteria thrive on fiber (prebiotics) and fermented foods (probiotics).',
    everydayFoods: ['Live plain yogurt or kefir', 'Oats, garlic, onions, apples & bananas', 'Beans, lentils & colorful vegetables', 'Kimchi, sauerkraut or miso'],
    africanAndBudgetFriendly: ['Plain fermented milk (amasi / maas / hodzeko / mursik)', 'Whole oats, bananas & apples', 'Sweet potatoes (with skin when washed)', 'Onions, garlic, cabbage & beans'],
    smartTip: 'Introduce higher-fiber and fermented foods gradually alongside water so your digestion stays comfortable.',
  },
  {
    id: 'steady-carbs',
    name: 'Steady Carbs & Protein',
    group: 'Daily fuel',
    accent: 'clay',
    shortRole: 'Prevents blood-sugar rollercoasters that mimic anxiety',
    whyItMatters:
      'Your brain relies on a steady stream of glucose for focus and calm. Going very long stretches without eating — or relying only on sugary drinks and ultra-refined snacks — can trigger sharp blood-sugar dips that feel a lot like shakiness, irritability, racing thoughts, or sudden sadness.',
    everydayFoods: ['Oats, wholegrain bread & brown rice', 'Sweet potatoes & quinoa', 'Protein pairs: eggs, beans, yogurt, nuts, chicken, tofu', 'Plenty of plain water & herbal teas'],
    africanAndBudgetFriendly: ['Porridge topped with peanut butter', 'Boiled sweet potato + roasted peanuts', 'Rice or sadza paired generously with beans, vegetables & a protein', 'Keeping a reusable bottle of water nearby'],
    smartTip: 'Pairing a slow carbohydrate with a little protein or healthy fat keeps your energy smooth for hours. Also notice how late-day caffeine affects your anxiety and sleep.',
  },
  {
    id: 'zinc-selenium',
    name: 'Zinc & Selenium',
    group: 'Trace minerals',
    accent: 'sage',
    shortRole: 'Antioxidant protection & immune-brain balance',
    whyItMatters:
      'The British Dietetic Association notes that low selenium has been associated with higher chances of low mood, while zinc supports immune health, brain cell communication, and resilience against oxidative stress.',
    everydayFoods: ['Brazil nuts (just 1–2 provides plenty of selenium!)', 'Pumpkin & sesame seeds', 'Chickpeas, lentils & wholemeal bread', 'Eggs, fish, meat & oats'],
    africanAndBudgetFriendly: ['Pumpkin seeds & peanuts', 'Wholemeal bread & eggs', 'Tinned fish, beans & lentils'],
    smartTip: 'You only need tiny amounts of trace minerals — variety across everyday whole foods beats mega-dose pills unless a clinician advises otherwise.',
  },
];

export const QUICK_MEAL_PAIRINGS = [
  {
    title: '5-Minute Calm Morning Bowl',
    items: 'Warm oats + peanut butter + sliced banana + pinch of cinnamon',
    highlights: 'Steady carbs, magnesium, potassium & vitamin B6',
    vibe: 'Zero chopping, cozy & budget-friendly',
  },
  {
    title: 'Iron + Vitamin C Power Plate',
    items: 'Stewed beans with tomato & onion + sautéed leafy greens + fresh orange wedge',
    highlights: 'Plant iron + folate + vitamin C (boosts absorption!) + gut fiber',
    vibe: 'Everyday staple across Southern & East Africa',
  },
  {
    title: 'Quick Study-Break Reset',
    items: 'Plain yogurt or amasi + roasted peanuts/walnuts + apple or berries + glass of water',
    highlights: 'Gut-friendly ferments, protein, healthy fats & hydration',
    vibe: 'Prevents the afternoon crash & jittery brain fog',
  },
  {
    title: 'Omega-3 Savory Toast',
    items: 'Wholegrain toast + mashed avocado or sardines + squeeze of lemon + boiled egg',
    highlights: 'Omega-3s (EPA/DHA), vitamin D, B12, selenium & steady fiber',
    vibe: 'Ready in minutes when energy is low',
  },
];

export const RELATIONSHIP_REFRAMES: RelationshipReframe[] = [
  {
    id: 'unheard',
    situation: 'Feeling ignored or brushed off',
    tensePhrase: '“You never listen to me. You clearly don’t even care how I feel.”',
    whyItStings: 'Words like “never” and mind-reading put the other person straight into defense mode, so the conversation turns into a courtroom debate.',
    calmerPhrase: '“When we were talking earlier and phones kept coming up, I felt a bit lonely. Could we take 15 quiet minutes to catch up?”',
    whyItHelps: 'Names the specific moment, shares your honest feeling, and offers one clear, doable request.',
  },
  {
    id: 'overwhelmed-friend',
    situation: 'Setting a boundary when your own battery is low',
    tensePhrase: '“Stop dumping all your problems on me, I can’t deal with you right now.”',
    whyItStings: 'Can leave someone feeling rejected or ashamed — often coming out when we waited too long to protect our own energy.',
    calmerPhrase: '“I really care about you and want to be there properly. My headspace is pretty drained tonight — can we check in tomorrow afternoon?”',
    whyItHelps: 'Reassures the relationship while staying completely firm and honest about your real limits.',
  },
  {
    id: 'family-pressure',
    situation: 'Disagreeing with family expectations',
    tensePhrase: '“You’re trying to control my entire life and you’ll never understand!”',
    whyItStings: 'Often escalates generational tension, especially when a parent or elder expresses care through worry or strict advice.',
    calmerPhrase: '“I know you want a safe, bright future for me, and I’m grateful for that. I’m also feeling intense pressure — could you hear out my perspective before we decide?”',
    whyItHelps: 'Acknowledges care underneath the pressure while calmly claiming room for your own voice.',
  },
  {
    id: 'repair-mistake',
    situation: 'Repairing after snapping during stress',
    tensePhrase: '“Sorry, okay?! I was just stressed — you know I didn’t mean it.”',
    whyItStings: 'Sounds rushed and asks the hurt person to immediately comfort you instead of owning the impact.',
    calmerPhrase: '“I’m sorry I snapped at you earlier. I was overwhelmed, and it wasn’t fair to aim that at you. Next time I’ll ask for a pause first — how are you feeling now?”',
    whyItHelps: 'Takes clean responsibility, explains without excusing, and invites real reconnection.',
  },
  {
    id: 'mixed-signals',
    situation: 'Asking for clarity in a friendship or dating dynamic',
    tensePhrase: '“Are you even into being friends/together anymore or are you just wasting my time?”',
    whyItStings: 'The accusation hides the vulnerable truth: you simply want clarity and steadiness.',
    calmerPhrase: '“I’ve really valued our time together, and lately I’ve felt a little unsure where we stand. What feels honest and comfortable for you right now?”',
    whyItHelps: 'Opens an honest door while preserving your self-respect — and their answer tells you a lot.',
  },
];
