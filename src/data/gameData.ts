export type ChapterId = 1 | 2 | 3 | 4 | 5;

export type InteractTarget = 'nest' | 'farm' | 'shelter' | 'reflect' | 'oldSwan' | null;

export type LearningTabKey = 'structure' | 'language' | 'verbs' | 'vocab';

export type PracticeStage = 'orientation' | 'complication' | 'resolution';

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

export interface PracticeQuestion {
  category: 'Vocabulary Activity' | 'Past Tense Practice';
  prompt: string;
  contextSentence: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface ChapterPracticeStageData {
  stage: PracticeStage;
  tag: string;
  title: string;
  subtitle: string;
  nextButtonLabel: string;
  questions: PracticeQuestion[];
}

export interface QuizQuestion {
  skillTag?: string;
  passage?: string;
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
    theme: 'Setting, Characters, Vocabulary & Past Tense',
    desc: 'Hatch the eggs, collect 3 Narrative Stars, and complete Orientation Vocabulary & Past Tense practice.'
  },
  {
    id: 2,
    title: 'Complication: Trials at the Farmyard',
    shortTitle: 'Complication',
    icon: '🌾',
    theme: 'Direct Speech, Vocabulary & Past Tense',
    desc: 'Face teasing at the farmyard and practice Complication vocabulary and past-tense saying verbs.'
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
    theme: 'Resolution, Vocabulary & Past Tense',
    desc: 'Transform into a graceful White Swan and master Resolution vocabulary and irregular past verbs.'
  },
  {
    id: 5,
    title: 'Narrative Text Quiz & Certificate',
    shortTitle: 'Quiz & Badge',
    icon: '🏆',
    theme: '20-Item Reading Comprehension & Grammar Check',
    desc: 'Answer 20 English Narrative Text & Reading Comprehension questions and earn your badge.'
  }
];

export const KNOWLEDGE_STARS_DATA: KnowledgeStarItem[] = [
  {
    title: 'Star 1: Orientation (Who, Where, When)',
    text: 'Every Narrative Text begins with an Orientation. Example: "Once upon a time, in a sunny spring meadow, a mother duck sat patiently on her nest beside a quiet pond." Vocabulary spotlight: meadow (grassy field), nest (bird home made of twigs), pond (small calm lake).',
    lesson:
      'Orientation introduces Who (characters), Where (setting), and When (time) using descriptive setting vocabulary.'
  },
  {
    title: 'Star 2: Simple Past Tense (Action Verbs)',
    text: 'Narrative texts tell events that happened in the past, so they use Past Tense (V2) action verbs: sit → sat, hatch → hatched, crack → cracked, swim → swam, paddle → paddled.',
    lesson:
      'Use Simple Past Tense (Subject + V2) for completed actions in the Orientation stage.'
  },
  {
    title: 'Star 3: Descriptive Adjectives & Noun Phrases',
    text: 'Writers use adjectives to help readers imagine the characters: "the fluffy yellow ducklings", "the clumsy grey duckling", "the shimmering blue pond", and "the cosy straw nest".',
    lesson:
      'Vocabulary like fluffy, clumsy, shimmering, and cosy makes Narrative Text vivid and engaging.'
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

export const CHAPTER_PRACTICE_DATA: Record<PracticeStage, ChapterPracticeStageData> = {
  orientation: {
    stage: 'orientation',
    tag: 'Chapter 1 · Orientation Lab',
    title: 'Orientation Vocabulary & Past Tense Practice',
    subtitle:
      'Complete these 4 Orientation exercises on story-opening vocabulary and Simple Past Tense verbs before entering Chapter 2.',
    nextButtonLabel: 'Continue to Chapter 2: Complication →',
    questions: [
      {
        category: 'Vocabulary Activity',
        prompt: 'What does the word "meadow" mean in the Orientation sentence below?',
        contextSentence:
          '"Once upon a time, in a sunny spring meadow, a mother duck sat on her nest beside a quiet pond."',
        options: [
          'A snowy mountain peak',
          'A grassy open field with wildflowers',
          'A crowded wooden barn',
          'A deep ocean trench'
        ],
        correct: 1,
        explain:
          'Correct! A "meadow" is a grassy open field, a classic peaceful setting word in Narrative Orientation.'
      },
      {
        category: 'Vocabulary Activity',
        prompt: 'Which adjective best describes the newly hatched yellow ducklings?',
        contextSentence: '"Three ___ yellow ducklings chirped softly inside the cosy nest."',
        options: ['icy', 'fluffy', 'fierce', 'frozen'],
        correct: 1,
        explain:
          'Great vocabulary choice! "Fluffy" means soft and covered in light feathers, matching baby ducklings.'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Choose the correct Simple Past Tense (V2) verb for "sit":',
        contextSentence: '"Mother Duck ___ patiently on her four eggs until spring arrived."',
        options: ['sit', 'sits', 'sat', 'sitting'],
        correct: 2,
        explain:
          'Well done! "Sit" is an irregular verb whose Simple Past (V2) form is "sat".'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Complete the Orientation sentence with the correct Past Tense (V2) verbs:',
        contextSentence:
          '"The large grey egg finally ___ open, and the duckling ___ across the pond."',
        options: [
          'crack / swim',
          'cracked / swam',
          'cracking / swimming',
          'cracks / swimmed'
        ],
        correct: 1,
        explain:
          'Spot on! "Crack" is regular (cracked), while "swim" is irregular (swam).'
      }
    ]
  },
  complication: {
    stage: 'complication',
    tag: 'Chapter 2 · Complication Lab',
    title: 'Complication Vocabulary & Past Tense Practice',
    subtitle:
      'Practice farmyard conflict vocabulary, saying verbs, and Simple Past Tense before braving Chapter 3.',
    nextButtonLabel: 'Continue to Chapter 3: Rising Action →',
    questions: [
      {
        category: 'Vocabulary Activity',
        prompt: 'What does the verb "teased" mean in this Complication scene?',
        contextSentence:
          '"The proud rooster and the goose teased the grey duckling because he looked different."',
        options: [
          'Helped and comforted kindly',
          'Made fun of or mocked unkindly',
          'Shared warm food together',
          'Invited to lead the flock'
        ],
        correct: 1,
        explain:
          'Correct! "To tease" means to laugh at or mock someone unkindly, which starts the story conflict.'
      },
      {
        category: 'Vocabulary Activity',
        prompt: 'Choose the best vocabulary word meaning "feeling embarrassed or guilty":',
        contextSentence:
          '"The grey duckling replied, \'Being different is nothing to be ___ of.\'"',
        options: ['ashamed', 'cheerful', 'sparkling', 'delighted'],
        correct: 0,
        explain:
          'Exactly! "Ashamed" means feeling embarrassed or sorry about something.'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Which past-tense Saying Verb fits the Direct Speech sentence?',
        contextSentence:
          '"\'You belong in another yard!\' ___ the noisy rooster loudly."',
        options: ['squawk', 'squawking', 'squawked', 'squawks'],
        correct: 2,
        explain:
          'Nice work! Past-tense saying verbs like "squawked", "replied", and "whispered" end in -ed or use V2 forms.'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Choose the correct irregular Past Tense (V2) pair for "feel" and "leave":',
        contextSentence:
          '"The grey duckling ___ lonely at the farmyard, so he ___ before sunset."',
        options: [
          'feeled / leaved',
          'felt / left',
          'feel / leave',
          'feeling / leaving'
        ],
        correct: 1,
        explain:
          'Excellent! Both verbs are irregular in Simple Past Tense: feel → felt and leave → left.'
      }
    ]
  },
  resolution: {
    stage: 'resolution',
    tag: 'Chapter 4 · Resolution & Coda Lab',
    title: 'Resolution Vocabulary & Past Tense Practice',
    subtitle:
      'Practice transformation vocabulary and irregular Simple Past verbs before starting the 20-question Quiz & Badge!',
    nextButtonLabel: 'Start Chapter 5: 20-Question Quiz & Badge →',
    questions: [
      {
        category: 'Vocabulary Activity',
        prompt: 'What does "reflection" mean in the Resolution lake scene?',
        contextSentence:
          '"He looked down into the clear water and saw the reflection of a graceful white swan."',
        options: [
          'A loud echo across the snow',
          'An image mirrored back on water or glass',
          'A shadow made by dark winter clouds',
          'A feather floating down from a tree'
        ],
        correct: 1,
        explain:
          'Correct! A "reflection" is your mirrored image seen on a shiny surface like calm water.'
      },
      {
        category: 'Vocabulary Activity',
        prompt: 'Which adjective means "moving with smooth beauty and elegance"?',
        contextSentence:
          '"No longer clumsy, the young bird became a ___ white swan on the lake."',
        options: ['graceful', 'freezing', 'frightened', 'noisy'],
        correct: 0,
        explain:
          'Spot on! "Graceful" describes smooth, elegant movement—highlighting the swan transformation.'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Choose the correct irregular Past Tense (V2) verbs for "grow" and "see":',
        contextSentence:
          '"Over the seasons, the duckling ___ strong and finally ___ his true self."',
        options: [
          'growed / seed',
          'grows / sees',
          'grew / saw',
          'grown / seen'
        ],
        correct: 2,
        explain:
          'Great job! In Simple Past Tense (V2), grow → grew and see → saw.'
      },
      {
        category: 'Past Tense Practice',
        prompt: 'Choose the correct Past Tense (V2) verb for "become":',
        contextSentence:
          '"After enduring winter bravely, the ugly duckling ___ a magnificent swan."',
        options: ['become', 'becomes', 'becomed', 'became'],
        correct: 3,
        explain:
          'Well done! "Become" is irregular—its Simple Past (V2) form is "became".'
      }
    ]
  }
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    skillTag: 'Narrative Structure',
    q: 'What is the main purpose of the "Orientation" paragraph in a Narrative Text?',
    options: [
      'To list the ingredients and steps to make something',
      'To introduce the characters, time, and setting of the story',
      'To end the story with a final problem',
      'To argue for or against an opinion'
    ],
    correct: 1,
    explain:
      'Correct! Orientation opens a Narrative Text by introducing Who (characters), When (time), and Where (setting).'
  },
  {
    skillTag: 'Simple Past Tense',
    q: 'Choose the correct Simple Past Tense (V2) sentence for the Ugly Duckling story:',
    options: [
      'Yesterday, the grey duckling swimmed across the cold lake.',
      'Yesterday, the grey duckling swims across the cold lake.',
      'Yesterday, the grey duckling swam across the cold lake.',
      'Yesterday, the grey duckling swimming across the cold lake.'
    ],
    correct: 2,
    explain:
      'Great job! "Swim" is an irregular verb whose Simple Past (V2) form is "swam".'
  },
  {
    skillTag: 'Direct Speech & Saying Verbs',
    q: 'Which sentence correctly uses Direct Speech and a Saying Verb from Chapter 2?',
    options: [
      'The rooster shouting, Go away, strange bird.',
      'The duckling replied calmly, "Being different is nothing to be ashamed of."',
      'The duckling reply that he was sad.',
      '"I am unique" say the grey duckling yesterday.'
    ],
    correct: 1,
    explain:
      'Spot on! Direct speech uses quotation marks ("...") together with a past-tense saying verb like "replied", "said", or "asked".'
  },
  {
    skillTag: 'Time Connectives',
    q: 'Which group of words are Time Connectives commonly used in Narrative Text?',
    options: [
      'Beautiful, fluffy, large, white',
      'Because, although, therefore, however',
      'Once upon a time, then, soon after, finally',
      'Quickly, bravely, softly, loudly'
    ],
    correct: 2,
    explain:
      'Well done! Time Connectives such as "Once upon a time", "then", "soon after", and "finally" sequence events in a story.'
  },
  {
    skillTag: 'Narrative Structure',
    q: 'In Narrative Text structure, what happens in the "Resolution" stage?',
    options: [
      'The conflict is resolved and the duckling discovers he is a graceful White Swan',
      'The eggs have not hatched yet at the nest',
      'The rooster first starts teasing the duckling',
      'The writer lists the dictionary definitions of verbs'
    ],
    correct: 0,
    explain:
      'Excellent! The Resolution solves the main Complication, leading smoothly into the moral lesson (Coda).'
  },
  {
    skillTag: 'Reading Comprehension · Literal Detail',
    passage:
      'Once upon a time, in a sunny spring meadow, a mother duck sat patiently on her warm nest beside a quiet pond. Three small yellow eggs cracked first, and three fluffy ducklings hopped out. Soon after, the fourth and largest grey egg hatched, revealing a big, clumsy grey duckling.',
    q: 'According to the passage, when and where did the story begin?',
    options: [
      'In winter inside a dark wooden barn',
      'In spring beside a quiet pond in a sunny meadow',
      'In autumn on top of a rocky mountain',
      'At midnight near a noisy city street'
    ],
    correct: 1,
    explain:
      'Correct! The Orientation clearly states the time ("spring") and place ("a sunny spring meadow... beside a quiet pond").'
  },
  {
    skillTag: 'Reading Comprehension · Specific Detail',
    passage:
      'Three small yellow eggs cracked first, and three fluffy ducklings hopped out. Soon after, the fourth and largest grey egg hatched, revealing a big, clumsy grey duckling. Mother Duck smiled because even though he looked different, he swam faster than all his siblings.',
    q: 'How was the fourth duckling different from the other three ducklings when they hatched?',
    options: [
      'He was tiny and refused to enter the water',
      'He was yellow and had shorter legs than the rest',
      'He came from the largest grey egg and looked big and clumsy, yet swam faster',
      'He could already fly higher than Mother Duck'
    ],
    correct: 2,
    explain:
      'Right! The passage explains he hatched from the largest grey egg, looked big and clumsy, and swam faster than his siblings.'
  },
  {
    skillTag: 'Reading Comprehension · Inference',
    passage:
      'Mother Duck smiled because even though he looked different, he swam faster than all his siblings. "Look how gracefully he paddles!" she whispered proudly.',
    q: 'What can we infer about Mother Duck’s feelings toward the grey duckling?',
    options: [
      'She was angry that he swam so fast',
      'She was proud and accepting of his unique strength',
      'She wanted to send him away from the pond',
      'She did not notice him in the water'
    ],
    correct: 1,
    explain:
      'Spot on! Words like "smiled" and "whispered proudly" show that Mother Duck felt proud and supportive.'
  },
  {
    skillTag: 'Reading Comprehension · Complication',
    passage:
      'At the farmyard fence, the proud rooster squawked, "Haha! Why is your neck so long and your feathers so grey?" The goose giggled beside the hay bale. Feeling hurt yet keeping his dignity, the grey duckling replied calmly, "Being different is nothing to be ashamed of."',
    q: 'Why did the rooster and the goose laugh at the grey duckling?',
    options: [
      'Because he ate all the corn in the barn',
      'Because of his unusual long neck and grey feathers',
      'Because he lost a swimming race in the pond',
      'Because he refused to wake up in the morning'
    ],
    correct: 1,
    explain:
      'Correct! They mocked his appearance—specifically his long neck and grey feathers.'
  },
  {
    skillTag: 'Reading Comprehension · Character Trait',
    passage:
      'Feeling hurt yet keeping his dignity, the grey duckling replied calmly, "Being different is nothing to be ashamed of." Later that evening, he left the noisy farmyard to search for a kinder place.',
    q: 'Which character trait did the grey duckling show when replying to the rooster?',
    options: [
      'Self-respect and calmness despite feeling hurt',
      'Cruelty and desire for revenge',
      'Laziness and fear of swimming',
      'Dishonesty toward his mother'
    ],
    correct: 0,
    explain:
      'Great reading! Responding "calmly" while "keeping his dignity" shows calm confidence and self-respect.'
  },
  {
    skillTag: 'Reading Comprehension · Vocabulary in Context',
    passage:
      'Feeling hurt yet keeping his dignity, the grey duckling replied calmly, "Being different is nothing to be ashamed of."',
    q: 'In the passage, the word "dignity" is closest in meaning to:',
    options: [
      'Extreme anger and shouting',
      'Self-respect and calm pride',
      'Deep sleepiness',
      'Physical speed in running'
    ],
    correct: 1,
    explain:
      'Correct! "Dignity" means calm self-respect even when treated unfairly.'
  },
  {
    skillTag: 'Reading Comprehension · Cause & Effect',
    passage:
      'Soon, harsh winter arrived. An icy wind blew across the fields, and the pond froze solid under a blanket of snow. The lonely duckling shivered in the cold, gathered three language clues in the snow, and finally found shelter inside a warm wooden cabin.',
    q: 'Why could the duckling no longer swim in the pond during winter?',
    options: [
      'The farmer drained all the water out',
      'The pond froze solid because of the icy winter wind',
      'The pond was too hot in the sun',
      'The rooster guarded the shore all winter'
    ],
    correct: 1,
    explain:
      'Well done! Cause and effect: the icy winter wind caused the pond to freeze solid.'
  },
  {
    skillTag: 'Reading Comprehension · Chronological Sequence',
    passage:
      'One winter evening, an icy wind blew across the snow. Meanwhile, the duckling searched bravely for shelter. Finally, he spotted a glowing lantern beside a wooden cabin and stepped inside out of the storm.',
    q: 'Which sequence correctly matches the order of events in the winter paragraph?',
    options: [
      'He entered the cabin → the wind started blowing → he saw the lantern',
      'The wind blew → he searched for shelter → he saw a lantern and entered the cabin',
      'He saw the lantern → spring arrived → the wind froze the pond',
      'He left the cabin → he met Mother Duck → the eggs hatched'
    ],
    correct: 1,
    explain:
      'Exactly! Time Connectives ("One winter evening", "Meanwhile", "Finally") mark the chronological order.'
  },
  {
    skillTag: 'Reading Comprehension · Pronoun Reference',
    passage:
      'Finally, he spotted a glowing lantern beside a wooden cabin and stepped inside out of the storm. Its warm hearth kept the young bird safe until the snow melted.',
    q: 'In the second sentence, what does the word "Its" refer to?',
    options: [
      'The winter storm',
      'The icy pond',
      'The wooden cabin',
      'The grey duckling'
    ],
    correct: 2,
    explain:
      'Spot on! "Its warm hearth" refers back to the wooden cabin mentioned in the previous sentence.'
  },
  {
    skillTag: 'Reading Comprehension · Resolution',
    passage:
      'When warm spring returned, the young bird spread his wide white wings and glided to the center of the shimmering lake. Looking down into the crystal-clear water, he gasped in amazement at his reflection. He was no longer an ugly duckling—he had grown into a magnificent White Swan!',
    q: 'What important truth did the young bird discover at the center of the lake?',
    options: [
      'He had shrunk back into a tiny yellow duckling',
      'He had grown into a magnificent White Swan',
      'He could no longer swim in deep water',
      'The farmyard rooster had followed him to the lake'
    ],
    correct: 1,
    explain:
      'Correct! Looking at his reflection revealed he had grown into a graceful White Swan.'
  },
  {
    skillTag: 'Reading Comprehension · Vocabulary in Context',
    passage:
      'When warm spring returned, the young bird spread his wide white wings and glided to the center of the shimmering lake. Looking down into the crystal-clear water, he gasped in amazement at his reflection.',
    q: 'What does the word "shimmering" tell the reader about the lake?',
    options: [
      'The water was muddy and completely dark',
      'The water shone softly with reflected light',
      'The water was frozen into thick ice',
      'The water was empty and dried up'
    ],
    correct: 1,
    explain:
      'Nice! "Shimmering" describes a gentle, sparkling shine on the surface of the water.'
  },
  {
    skillTag: 'Reading Comprehension · Coda & Dialogue',
    passage:
      'The Wise Old Swan swam beside him and smiled warmly. "Your patience through hardship and your kindness during teasing proved your true beauty," the elder swan said. "Welcome home to the lake."',
    q: 'According to the Wise Old Swan, what proved the young swan’s true beauty?',
    options: [
      'Being louder than the rooster at the farmyard',
      'His patience during hardship and kindness during teasing',
      'Having the biggest nest beside the fence',
      'Hiding from everyone even after spring arrived'
    ],
    correct: 1,
    explain:
      'Correct! The Wise Old Swan praised his patience and kindness as the source of true beauty.'
  },
  {
    skillTag: 'Reading Comprehension · Moral Value (Coda)',
    passage:
      'From that day on, the young swan never judged others by how they looked. He welcomed every newcomer to the pond with warmth and respect.',
    q: 'What is the main moral message (Coda) of The Ugly Duckling story?',
    options: [
      'Only birds with bright yellow feathers belong together',
      'Never judge others by their appearance; patience and kindness let true potential shine',
      'Running away from problems means you never grow up',
      'Winter is always longer than spring'
    ],
    correct: 1,
    explain:
      'Excellent! The Coda teaches empathy, anti-bullying, and patience as each person discovers their potential.'
  },
  {
    skillTag: 'Reading Comprehension · Author’s Purpose',
    passage:
      'Once upon a time, a lonely grey duckling survived teasing and freezing winter winds before discovering he was a majestic White Swan.',
    q: 'What is the primary social function (purpose) of this Narrative Text?',
    options: [
      'To instruct readers step by step on how to build a wooden cabin',
      'To entertain readers and teach a moral lesson through an imaginative story',
      'To report daily weather temperatures in Celsius',
      'To persuade readers to buy farmyard animals'
    ],
    correct: 1,
    explain:
      'Spot on! The social function of a Narrative Text is to entertain readers while conveying meaningful moral values.'
  },
  {
    skillTag: 'Reading Comprehension · Language Synthesis',
    passage:
      'One spring morning, he spread his wings, glided softly across the pond, and whispered happily, "I finally found where I belong."',
    q: 'Which set of language features ALL appear in the sentence above?',
    options: [
      'Imperative verbs, bullet lists, and future tense "will"',
      'A time connective, Simple Past Tense verbs, a saying verb, and Direct Speech',
      'Present continuous tense and passive voice instructions',
      'Comparative adjectives and persuasive modal verbs'
    ],
    correct: 1,
    explain:
      'Master level! "One spring morning" (time connective), "spread / glided / found" (past tense), "whispered" (saying verb), and quotation marks (direct speech) all appear together.'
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
      title: 'Orientation: sit → sat · hatch → hatched · wait → waited · swim → swam',
      text: 'Setting & Opening Verbs: "Mother Duck sat on her nest, waited patiently until all eggs hatched, and watched how well he swam."'
    },
    {
      icon: '🌾',
      title: 'Complication: squawk → squawked · reply → replied · feel → felt · leave → left',
      text: 'Conflict & Dialogue Verbs: "The rooster squawked loudly, the duckling replied calmly, yet he felt lonely and left the farm."'
    },
    {
      icon: '❄️',
      title: 'Winter: blow → blew · freeze → froze · shiver → shivered · find → found',
      text: 'Winter Survival Verbs: "An icy wind blew across the meadow and the water froze, yet he bravely found shelter."'
    },
    {
      icon: '🦢',
      title: 'Resolution: glide → glided · see → saw · grow → grew · become → became',
      text: 'Transformation Verbs: "He glided across the lake, saw his reflection, and realized he had grown and become a white swan!"'
    }
  ],
  vocab: [
    {
      icon: '🌿',
      title: 'Orientation Vocabulary (Setting & Characters)',
      text: 'meadow (grassy open field), pond (small quiet body of water), nest (twigs woven for eggs), fluffy (soft and feathery), clumsy (awkward in movement).'
    },
    {
      icon: '🐓',
      title: 'Complication Vocabulary (Conflict & Emotion)',
      text: 'tease (make fun of unkindly), ashamed (feeling embarrassed), dignity (calm self-respect), squawk (harsh bird cry), resilient (strong through hardship).'
    },
    {
      icon: '❄️',
      title: 'Rising Action Vocabulary (Winter & Shelter)',
      text: 'fierce (intense and strong), freeze (turn into solid ice), shiver (tremble from cold), shelter (safe place out of bad weather), cabin (small wooden house).'
    },
    {
      icon: '🦢',
      title: 'Resolution & Coda Vocabulary (Transformation)',
      text: 'shimmering (glowing with soft light), reflection (mirrored image on water), graceful (smooth and elegant), magnificent (splendid and impressive), potential (hidden strength).'
    }
  ]
};
