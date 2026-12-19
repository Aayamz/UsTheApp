import type {
  TrailEntry,
  SparkPrompt,
  SomedayCapsule,
  PickCard,
  PickSwipe,
  NudgeRecord,
} from './db';

export const DEMO_COUPLE = {
  pairId: 'demo-pair-maya-rohan',
  spaceName: 'Maya & Rohan',
  user: {
    id: 'demo-user-maya',
    name: 'Maya',
    initials: 'M',
    email: 'maya@demo.local',
    avatar: '',
    role: 'creator' as const,
    roleLabel: 'Demo Preview · Creator',
    isOnline: true,
  },
  partner: {
    id: 'demo-user-rohan',
    name: 'Rohan',
    initials: 'R',
    email: 'rohan@demo.local',
    avatar: '',
    role: 'partner' as const,
    roleLabel: 'Demo Partner',
    isOnline: true,
  },
};

function daysAgoIso(days: number, hour = 18, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function daysFromNowIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

function daysAgoDateStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

// Curated scenic/food/object images only — no photos of real people.
const IMG = {
  lisbon: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&auto=format&fit=crop&q=80',
  coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80',
  ramen: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80',
  rooftop: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&auto=format&fit=crop&q=80',
  books: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&auto=format&fit=crop&q=80',
  pancakes: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&auto=format&fit=crop&q=80',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
  sushi: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80',
  tacos: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80',
  gelato: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&auto=format&fit=crop&q=80',
  cinema: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80',
  movieNight: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&auto=format&fit=crop&q=80',
  beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
  vinyl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
  mountains: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
  travel: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80',
  lake: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
};

export const DEMO_SAMPLE_IMAGES = [IMG.coffee, IMG.lake, IMG.ramen, IMG.beach];

export interface DemoState {
  trailEntries: TrailEntry[];
  sparkPrompts: SparkPrompt[];
  somedayCapsules: SomedayCapsule[];
  pickCards: PickCard[];
  pickSwipes: Record<string, PickSwipe>;
  nudges: NudgeRecord[];
}

export function createInitialDemoState(): DemoState {
  const todayStr = new Date().toISOString().split('T')[0];

  const trailEntries: TrailEntry[] = [
    {
      id: 'demo-t-countdown-1',
      type: 'countdown',
      title: 'Long weekend in Lisbon',
      description: 'Pastéis de nata, sunset tram rides, and zero alarms for four straight days.',
      imageUrl: IMG.lisbon,
      date: daysAgoIso(1, 10, 15),
      partner: 'Rohan',
      likesCount: 2,
      likedByMe: true,
      countdownTarget: daysFromNowIso(18),
      location: 'Lisbon, Portugal',
    },
    {
      id: 'demo-t-moment-1',
      type: 'moment',
      title: 'Rainy Sunday ramen attempt #3',
      description: 'We finally nailed the soft-boiled eggs and spent two hours arguing over the chili oil ratio.',
      imageUrl: IMG.ramen,
      date: daysAgoIso(2, 20, 10),
      partner: 'You',
      likesCount: 2,
      likedByMe: true,
      location: 'Our kitchen',
    },
    {
      id: 'demo-t-moment-2',
      type: 'moment',
      title: 'First rooftop evening of the season',
      description: 'String lights, overpriced lemonade, and watching the city switch on from above.',
      imageUrl: IMG.rooftop,
      date: daysAgoIso(6, 19, 45),
      partner: 'Rohan',
      likesCount: 1,
      likedByMe: false,
      location: 'Harbor Terrace',
    },
    {
      id: 'demo-t-countdown-2',
      type: 'countdown',
      title: 'Two-year anniversary dinner',
      description: 'Same corner table we had on our very first anniversary.',
      imageUrl: IMG.pizza,
      date: daysAgoIso(9, 12, 0),
      partner: 'You',
      likesCount: 2,
      likedByMe: true,
      countdownTarget: daysFromNowIso(42),
      location: 'Osteria Verde',
    },
    {
      id: 'demo-t-moment-3',
      type: 'moment',
      title: 'Independent bookstore detour',
      description: 'Went in for one paperback. Left with five books and a stamped tote bag.',
      imageUrl: IMG.books,
      date: daysAgoIso(12, 15, 20),
      partner: 'Rohan',
      likesCount: 2,
      likedByMe: true,
      location: 'Cedar Street Books',
    },
    {
      id: 'demo-t-moment-4',
      type: 'moment',
      title: 'Cardamom coffee & quiet morning',
      description: 'Both phones in airplane mode until 10 AM — we need to do this every Saturday.',
      imageUrl: IMG.coffee,
      date: daysAgoIso(17, 9, 5),
      partner: 'You',
      likesCount: 1,
      likedByMe: false,
      location: 'Linden Roasters',
    },
    {
      id: 'demo-t-moment-5',
      type: 'moment',
      title: 'Midnight pancake stack',
      description: 'Turned a late drive home into a kitchen experiment. Slightly burnt, 10/10 mood.',
      imageUrl: IMG.pancakes,
      date: daysAgoIso(23, 23, 15),
      partner: 'Rohan',
      likesCount: 2,
      likedByMe: true,
      location: 'Home',
    },
  ];

  const sparkPrompts: SparkPrompt[] = [
    {
      id: `demo-s-${todayStr}`,
      date: todayStr,
      question: 'What is one tiny habit of mine from this week that quietly made you smile?',
      category: 'Daily Check-in',
      revealed: false,
    },
    {
      id: `demo-s-${daysAgoDateStr(1)}`,
      date: daysAgoDateStr(1),
      question: 'If we got an unexpected free Saturday tomorrow, what should be the first rule?',
      category: 'Cozy Plans',
      userAnswer: 'No errands before noon — coffee on the balcony first.',
      partnerAnswer: 'Phones on silent and we pick a neighborhood we have never walked through.',
      revealed: true,
      answeredAt: daysAgoIso(1, 21, 5),
    },
    {
      id: `demo-s-${daysAgoDateStr(4)}`,
      date: daysAgoDateStr(4),
      question: 'Which meal we cooked together still lives rent-free in your head?',
      category: 'Memories',
      userAnswer: 'That chaotic garlic lemon pasta when the power flickered.',
      partnerAnswer: 'The crispy rice bowls we made after getting stuck in the rain!',
      revealed: true,
      answeredAt: daysAgoIso(4, 20, 30),
    },
    {
      id: `demo-s-${daysAgoDateStr(9)}`,
      date: daysAgoDateStr(9),
      question: 'What song should play during the end credits of our year so far?',
      category: 'Soundtrack',
      userAnswer: 'Anything warm with acoustic guitar and too much reverb.',
      partnerAnswer: 'Harvest Moon — slow, slightly nostalgic, impossible not to hum.',
      revealed: true,
      answeredAt: daysAgoIso(9, 22, 12),
    },
  ];

  const somedayCapsules: SomedayCapsule[] = [
    {
      id: 'demo-c-openable',
      title: 'Note from last month’s hike',
      unlockDate: daysAgoIso(1, 8, 0),
      content:
        'Before we drove back down from the ridge, you said you wanted to remember how quiet the valley sounded right after the fog lifted. Keeping this here so we never lose that afternoon.',
      mediaType: 'image',
      mediaUrl: IMG.mountains,
      sealedBy: 'Rohan',
      isUnlocked: false,
      createdAt: daysAgoIso(28, 17, 40),
      contributors: [
        {
          id: 'demo-user-rohan',
          name: 'Rohan',
          avatar: 'R',
          addedAt: daysAgoIso(28, 17, 40),
          messageSnippet: 'Before we drove back down from the ridge...',
        },
      ],
    },
    {
      id: 'demo-c-unlocked',
      title: 'Our first apartment keys',
      unlockDate: daysAgoIso(14, 9, 0),
      content:
        'Sitting on the floor surrounded by unopened boxes, eating cold pizza off paper towels. Everything felt loud and unfinished and completely ours.',
      mediaType: 'text',
      sealedBy: 'You',
      isUnlocked: true,
      createdAt: daysAgoIso(90, 21, 0),
      contributors: [
        {
          id: 'demo-user-maya',
          name: 'Maya',
          avatar: 'M',
          addedAt: daysAgoIso(90, 21, 0),
          messageSnippet: 'Sitting on the floor surrounded by unopened boxes...',
        },
      ],
    },
    {
      id: 'demo-c-future',
      title: 'Open on our 2nd anniversary',
      unlockDate: daysFromNowIso(42),
      content:
        'A list of five promises and three ridiculous inside jokes we wrote down to compare with where we are a year from now.',
      mediaType: 'text',
      sealedBy: 'You',
      isUnlocked: false,
      createdAt: daysAgoIso(18, 22, 15),
      contributors: [
        {
          id: 'demo-user-maya',
          name: 'Maya',
          avatar: 'M',
          addedAt: daysAgoIso(18, 22, 15),
          messageSnippet: 'A list of five promises...',
        },
      ],
    },
  ];

  const pickCards: PickCard[] = [
    {
      id: 'demo-p-food-1',
      deck: 'food',
      title: 'Wood-Fired Neapolitan Pizza',
      description: 'Charred sourdough crust, burrata, crushed San Marzano tomatoes, and fresh basil.',
      image: IMG.pizza,
      tags: ['Comfort', 'Date Night'],
      rating: '4.9 ★',
    },
    {
      id: 'demo-p-food-2',
      deck: 'food',
      title: 'Late-Night Birria Tacos',
      description: 'Crispy folded tacos with slow-simmered consommé and freshly mashed guacamole.',
      image: IMG.tacos,
      tags: ['Casual', 'Spicy'],
      rating: '4.8 ★',
    },
    {
      id: 'demo-p-food-3',
      deck: 'food',
      title: 'Omakase Counter Night',
      description: 'Twelve-course seasonal nigiri tasting, warm miso soup, and quiet counter seats.',
      image: IMG.sushi,
      tags: ['Special', 'Japanese'],
      rating: '4.9 ★',
    },
    {
      id: 'demo-p-food-4',
      deck: 'food',
      title: 'Midnight Pistachio Gelato Walk',
      description: 'Two cones, no destination, just a slow loop through the park after dinner.',
      image: IMG.gelato,
      tags: ['Sweet', 'Spontaneous'],
      rating: '4.7 ★',
    },
    {
      id: 'demo-p-movie-1',
      deck: 'movie',
      title: 'Indie Cinema Double Feature',
      description: 'Two back-to-back 35mm screenings at the old theater with buttered popcorn.',
      image: IMG.cinema,
      tags: ['Nostalgic', 'Weekend'],
      rating: '4.9 ★',
    },
    {
      id: 'demo-p-movie-2',
      deck: 'movie',
      title: 'Blanket-Fort Comfort Comedy',
      description: 'Rewatch our favorite feel-good classic with zero pausing and extra snacks.',
      image: IMG.movieNight,
      tags: ['Cozy', 'At Home'],
      rating: '4.8 ★',
    },
    {
      id: 'demo-p-plan-1',
      deck: 'plan',
      title: 'Golden-Hour Beach Picnic',
      description: 'Thermos of chai, sourdough loaf, grapes, and a thick wool blanket by the water.',
      image: IMG.beach,
      tags: ['Outdoors', 'Sunset'],
      rating: '5.0 ★',
    },
    {
      id: 'demo-p-plan-2',
      deck: 'plan',
      title: 'Vinyl & Board Game Evening',
      description: 'Dim lamps, spinning favorite records, and a best-of-three tournament.',
      image: IMG.vinyl,
      tags: ['Playful', 'Rainy Day'],
      rating: '4.8 ★',
    },
    {
      id: 'demo-p-travel-1',
      deck: 'travel',
      title: 'A-Frame Mountain Cabin',
      description: 'Fireplace crackling, crisp pine air, and slow mornings looking out over the ridge.',
      image: IMG.mountains,
      tags: ['Nature', 'Weekend'],
      rating: '4.9 ★',
    },
    {
      id: 'demo-p-travel-2',
      deck: 'travel',
      title: 'Old-Town Tram & Coastline Escape',
      description: 'Walkable cobblestone streets, morning bakery stops, and coastal train views.',
      image: IMG.travel,
      tags: ['City', 'Adventure'],
      rating: '5.0 ★',
    },
  ];

  // Pre-seed Rohan's right swipes so the visitor's very first right swipe triggers a live match!
  const pickSwipes: Record<string, PickSwipe> = {
    'demo-p-food-1': {
      cardId: 'demo-p-food-1',
      partnerSwipe: 'right',
      matched: false,
      timestamp: daysAgoIso(0, 11, 20),
    },
    'demo-p-movie-1': {
      cardId: 'demo-p-movie-1',
      partnerSwipe: 'right',
      matched: false,
      timestamp: daysAgoIso(0, 12, 5),
    },
    'demo-p-plan-1': {
      cardId: 'demo-p-plan-1',
      partnerSwipe: 'right',
      matched: false,
      timestamp: daysAgoIso(1, 14, 0),
    },
    'demo-p-travel-1': {
      cardId: 'demo-p-travel-1',
      partnerSwipe: 'right',
      matched: false,
      timestamp: daysAgoIso(2, 16, 45),
    },
  };

  const nudges: NudgeRecord[] = [
    {
      id: 'demo-n-1',
      sender: 'Rohan',
      emoji: '☕',
      label: 'Coffee break?',
      timestamp: daysAgoIso(0, 14, 10),
      viewed: true,
    },
    {
      id: 'demo-n-2',
      sender: 'You',
      emoji: '💖',
      label: 'Thinking of you',
      timestamp: daysAgoIso(0, 10, 42),
      viewed: true,
    },
    {
      id: 'demo-n-3',
      sender: 'Rohan',
      emoji: '🌙',
      label: 'Goodnight sweetie',
      timestamp: daysAgoIso(1, 23, 5),
      viewed: true,
    },
    {
      id: 'demo-n-4',
      sender: 'You',
      emoji: '⚡',
      label: 'Missing you right now',
      timestamp: daysAgoIso(2, 16, 18),
      viewed: true,
    },
  ];

  return {
    trailEntries,
    sparkPrompts,
    somedayCapsules,
    pickCards,
    pickSwipes,
    nudges,
  };
}

export const SCRIPTED_SPARK_REPLIES = [
  'You saved the last warm almond croissant for me on Tuesday without even mentioning it.',
  'Definitely the way you hum quietly while making morning coffee — it always resets my whole day.',
  'Sending me that tiny photo of the sunset from your walk home right when my afternoon was dragging.',
  'How you always remember to put the blanket in the dryer for five minutes on chilly nights.',
];

export const SCRIPTED_NUDGE_REPLIES: Array<{ emoji: string; label: string }> = [
  { emoji: '🥰', label: 'Right back at you!' },
  { emoji: '☕', label: 'Meet me for iced coffee in 10?' },
  { emoji: '💖', label: 'Just smiled at my phone' },
  { emoji: '🌙', label: 'Counting down until we hang out' },
];
