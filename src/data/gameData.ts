export type ChapterId = 1 | 2 | 3 | 4 | 5;

export type InteractTarget = 'nest' | 'farm' | 'shelter' | 'reflect' | 'oldSwan' | null;

export type LearningTabKey = 'structure' | 'language' | 'verbs';

export const SCHOOL_LOGO_SRC = '/assets/aistudio/Logo_sniper_hitam__2__1dd85f5d.png';

export interface StudentIdentity {
  name: string;
  className: string;
  absenNumber: string;
}

export interface QuestionAnswerRecord {
  questionNumber: number;
  selectedLetter: string;
  selectedText: string;
  isCorrect: boolean;
}

export interface StudentRecapRecord {
  id: string;
  uid?: string;
  studentEmail?: string;
  name: string;
  className: string;
  absenNumber: string;
  score: number;
  mastery: number;
  completedChapters?: number[];
  correctCount: number;
  totalQuestions: number;
  answers: QuestionAnswerRecord[];
  completedAt: string;
  source?: 'cloud' | 'local';
}

export interface ChapterInfo {
  id: ChapterId;
  title: string;
  shortTitle: string;
  icon: string;
  theme: string;
  desc: string;
}

export interface KnowledgeStarItem {
  title: string;
  text: string;
  lesson: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface LearningCardItem {
  icon: string;
  title: string;
  text: string;
}

export interface StoryModalAction {
  label: string;
  variant?: 'amber' | 'emerald' | 'sky' | 'pink' | 'purple';
  onClick: () => void;
}

export interface StoryModalData {
  icon: string;
  tag: string;
  title: string;
  body: string;
  lesson?: string;
  actions: StoryModalAction[];
}

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'Orientation: By the Spring Pond',
    shortTitle: 'Orientation',
    icon: '🥚',
    theme: 'Setting, Characters & Past Tense',
    desc: 'Hatch the eggs by the pond and collect 3 Narrative Knowledge Stars.'
  },
  {
    id: 2,
    title: 'Complication: Trials at the Farmyard',
    shortTitle: 'Complication',
    icon: '🌾',
    theme: 'Direct Speech & Saying Verbs',
    desc: 'Face teasing at the farmyard using polite Direct Speech and empathy.'
  },
  {
    id: 3,
    title: 'Rising Action: Surviving Winter',
    shortTitle: 'Time Connectives',
    icon: '❄️',
    theme: 'Time Connectives & Irregular Verbs',
    desc: 'Gather 3 winter language clues in the snow and reach the warm cabin.'
  },
  {
    id: 4,
    title: 'Resolution: The Spring Miracle',
    shortTitle: 'Resolution',
    icon: '🦢',
    theme: 'Resolution & Coda (Moral Value)',
    desc: 'Swim to the lake mirror and transform into a graceful White Swan!'
  },
  {
    id: 5,
    title: 'Narrative Text Quiz & Certificate',
    shortTitle: 'Quiz & Badge',
    icon: '🏆',
    theme: 'Grammar & Structure Check',
    desc: 'Answer 5 English Narrative Text questions and earn your badge.'
  }
];

export const KNOWLEDGE_STARS_DATA: KnowledgeStarItem[] = [
  {
    title: 'Star 1: Orientation (Who, Where, When)',
    text: 'Every Narrative Text begins with an Orientation. Example: "Once upon a time, in a sunny spring meadow, a mother duck sat patiently on her nest beside a quiet pond."',
    lesson: 'Orientation introduces the characters (Who), the place (Where), and the time (When) of the story.'
  },
  {
    title: 'Star 2: Simple Past Tense (Action Verbs)',
    text: 'Narrative texts tell events that happened in the past, so they use Past Tense (V2) action verbs such as hatched, swam, paddled, looked, and felt.',
    lesson: 'Use Simple Past Tense (Subject + V2) to describe completed actions in a story.'
  },
  {
    title: 'Star 3: Descriptive Adjectives & Noun Phrases',
    text: 'Writers use adjectives to help readers imagine the characters and setting: "the fluffy yellow ducklings", "the large grey duckling", and "the shimmering blue pond".',
    lesson: 'Adjectives make Narrative Text vivid and engaging to read.'
  }
];

export const WINTER_CLUES_DATA: KnowledgeStarItem[] = [
  {
    title: 'Clue 1: Time Connectives',
    text: 'Collected Time Connectives: "One winter day", "Soon after", "Meanwhile", and "Finally" link story events in clear chronological order.'
  },
  {
    title: 'Clue 2: Irregular Past Verbs (V2)',
    text: 'Collected Irregular Verbs: blow → blew, freeze → froze, fly → flew, find → found. They change form instead of adding -ed!'
  },
  {
    title: 'Clue 3: Adverbs of Manner & Place',
    text: 'Collected Adverbs: "bravely", "quietly", "across the snowy field", and "inside a warm wooden cabin" show how and where events happened.'
  }
].map((item) => ({ ...item, lesson: item.text }));

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'What is the main purpose of the "Orientation" paragraph in a Narrative Text?',
    options: [
      'To list the ingredients and steps to make something',
      'To introduce the characters, time, and setting of the story',
      'To end the story with a final problem',
      'To argue for or against an opinion'
    ],
    correct: 1,
    explain: 'Correct! Orientation opens a Narrative Text by introducing Who (characters), When (time), and Where (setting).'
  },
  {
    q: 'Choose the correct Simple Past Tense (V2) sentence for the Ugly Duckling story:',
    options: [
      'Yesterday, the grey duckling swimmed across the cold lake.',
      'Yesterday, the grey duckling swims across the cold lake.',
      'Yesterday, the grey duckling swam across the cold lake.',
      'Yesterday, the grey duckling swimming across the cold lake.'
    ],
    correct: 2,
    explain: 'Great job! "Swim" is an irregular verb whose Simple Past (V2) form is "swam".'
  },
  {
    q: 'Which sentence correctly uses Direct Speech and a Saying Verb from Chapter 2?',
    options: [
      'The rooster shouting, Go away, strange bird.',
      'The duckling replied calmly, "Being different is nothing to be ashamed of."',
      'The duckling reply that he was sad.',
      '"I am unique" say the grey duckling yesterday.'
    ],
    correct: 1,
    explain: 'Spot on! Direct speech uses quotation marks ("...") together with a past-tense saying verb like "replied", "said", or "asked".'
  },
  {
    q: 'Which group of words are Time Connectives commonly used in Narrative Text?',
    options: [
      'Beautiful, fluffy, large, white',
      'Because, although, therefore, however',
      'Once upon a time, then, soon after, finally',
      'Quickly, bravely, softly, loudly'
    ],
    correct: 2,
    explain: 'Well done! Time Connectives such as "Once upon a time", "then", "soon after", and "finally" sequence events in a story.'
  },
  {
    q: 'In Narrative Text structure, what happens in the "Resolution" stage?',
    options: [
      'The conflict is resolved and the duckling discovers he is a graceful White Swan',
      'The eggs have not hatched yet at the nest',
      'The rooster first starts teasing the duckling',
      'The writer lists the dictionary definitions of verbs'
    ],
    correct: 0,
    explain: 'Excellent! The Resolution solves the main Complication, leading smoothly into the moral lesson (Coda).'
  }
];

export const LEARNING_CORNER: Record<LearningTabKey, LearningCardItem[]> = {
  structure: [
    {
      icon: '📖',
      title: '1. Orientation (Introduction)',
      text: 'Sets the scene and introduces the participants (Who, Where, When). Example: "Once upon a time, by a peaceful pond in spring, four eggs hatched in a cosy nest."'
    },
    {
      icon: '⚡',
      title: '2. Complication (Conflict)',
      text: 'Describes the rising problems or crises faced by the main character. Example: "The farmyard animals teased the grey duckling, so he wandered alone into the freezing winter."'
    },
    {
      icon: '🌟',
      title: '3. Resolution (Solution)',
      text: 'Shows how the conflict is finally resolved, for better or worse. Example: "When spring returned, he looked into the clear water and discovered he had grown into a graceful white swan."'
    },
    {
      icon: '💡',
      title: '4. Re-orientation / Coda (Moral Value)',
      text: 'An optional closing comment that shares the moral lesson of the narrative: respect differences, reject bullying, stay resilient, and believe in your own potential.'
    }
  ],
  language: [
    {
      icon: '⏳',
      title: 'Simple Past Tense (V2)',
      text: 'Narratives recount past events using Past Tense verbs. Regular verbs add -ed (hatched, walked, stayed), while irregular verbs change form (swam, grew, felt, became).'
    },
    {
      icon: '💬',
      title: 'Saying Verbs & Direct Speech',
      text: 'Dialogues use saying verbs (said, asked, replied, squawked, whispered) and quotation marks: The wise swan said, "Kindness makes you shine brighter than any feather."'
    },
    {
      icon: '🔗',
      title: 'Time Connectives & Conjunctions',
      text: 'Words that order events over time: Once upon a time, One day, After that, Meanwhile, Later, Suddenly, Finally.'
    },
    {
      icon: '🎨',
      title: 'Adjectives & Action Verbs',
      text: 'Action verbs show physical movement (paddled, flapped, shivered, glided), while adjectives describe nouns clearly (fluffy, clumsy, icy, majestic).'
    }
  ],
  verbs: [
    {
      icon: '🥚',
      title: 'hatch → hatched · wait → waited · look → looked',
      text: 'Regular Past Verbs (-ed): "Mother Duck waited patiently until all four eggs hatched, and everyone looked at the big grey duckling."'
    },
    {
      icon: '🌊',
      title: 'swim → swam · paddle → paddled · feel → felt',
      text: 'Irregular & Regular Mix: "Even though he felt lonely, the duckling swam gracefully across the shimmering pond."'
    },
    {
      icon: '❄️',
      title: 'blow → blew · freeze → froze · find → found',
      text: 'Winter Irregular Verbs: "An icy wind blew across the meadow and the water froze, yet he bravely found shelter."'
    },
    {
      icon: '🦢',
      title: 'grow → grew · see → saw · become → became',
      text: 'Transformation Irregular Verbs: "He looked into the water, saw his reflection, and realized he had grown and become a white swan!"'
    }
  ]
};
