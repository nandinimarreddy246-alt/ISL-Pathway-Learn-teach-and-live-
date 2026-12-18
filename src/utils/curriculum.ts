import type {
  AssignmentItem,
  AssignmentProgressRecord,
  ChatMessage,
  ClassSession,
  CourseCategory,
  LessonItem,
  QuizAttemptRecord,
  QuizItem,
  QuizQuestion,
} from '../types/isl';

const STANDARD_ATTRIBUTION =
  'Educational video source: Indian Sign Language Research and Training Centre (ISLRTC), Government of India, and NCERT, as applicable.';

export const OFFICIAL_VIDEO_RESOURCES = {
  initiatingConversation: {
    watchUrl: 'https://www.youtube.com/watch?v=gXFdLnaDJ-I',
    embedUrl: 'https://www.youtube.com/embed/gXFdLnaDJ-I',
    title: 'NCERT – Initiating Conversation',
    source: 'NCERT (National Council of Educational Research and Training)',
  },
  manualAlphabet: {
    watchUrl: 'https://www.youtube.com/watch?v=0emXzSDO61U',
    embedUrl: 'https://www.youtube.com/embed/0emXzSDO61U',
    title: 'ISLRTC – Understanding the Indian Sign Language Manual Alphabet',
    source:
      'Indian Sign Language Research and Training Centre (ISLRTC), Government of India',
  },
  surroundings: {
    watchUrl: 'https://www.youtube.com/watch?v=duNhCxtsJsA',
    embedUrl: 'https://www.youtube.com/embed/duNhCxtsJsA',
    title: 'NCERT – Surroundings in ISL',
    source: 'NCERT (National Council of Educational Research and Training)',
  },
  sustainingConversation: {
    watchUrl: 'https://www.youtube.com/watch?v=XO9QJBc_vvA',
    embedUrl: 'https://www.youtube.com/embed/XO9QJBc_vvA',
    title: 'NCERT – Sustaining Conversation in ISL',
    source: 'NCERT (National Council of Educational Research and Training)',
  },
  sharingMore: {
    watchUrl: 'https://www.youtube.com/watch?v=N9-yOKBxroY',
    embedUrl: 'https://www.youtube.com/embed/N9-yOKBxroY',
    title: 'NCERT – Sharing More',
    source: 'NCERT (National Council of Educational Research and Training)',
  },
  deafCultureWrappingUp: {
    watchUrl: 'https://www.youtube.com/watch?v=m4S0R9yXulU',
    embedUrl: 'https://www.youtube.com/embed/m4S0R9yXulU',
    title: 'NCERT – Understanding Deaf Culture and Wrapping Up',
    source: 'NCERT (National Council of Educational Research and Training)',
  },
  greetingsAndSalutations: {
    watchUrl: 'https://www.youtube.com/watch?v=5vHmvYA8Z6Q',
    embedUrl: 'https://www.youtube.com/embed/5vHmvYA8Z6Q',
    title: 'Greetings and Salutations in Indian Sign Language',
    source:
      'Indian Sign Language Research and Training Centre (ISLRTC), Government of India',
  },
} as const;

export const COURSE_CATEGORIES: CourseCategory[] = [
  {
    id: 'greetings',
    title: 'ISL Greetings',
    description:
      'Learn Deaf cultural etiquette, visual attention conventions, polite introductions, and opening exchanges in Indian Sign Language.',
    level: 'Beginner',
    estimatedHours: '1.5 hrs',
    lessons: [
      {
        id: 'greetings-1',
        courseId: 'greetings',
        lessonNumber: 1,
        title: 'Deaf Culture Etiquette & Visual Attention',
        duration: '10 min',
        introduction:
          'Respectful communication and clear visual attention are essential when interacting with Deaf people in Indian Sign Language.',
        objectives: [
          'Understand why respectful communication and mutual visual attention matter before signing.',
          'Observe Deaf culture perspectives shared in the official NCERT video.',
          'Explore how polite attention supports welcoming conversational openings.',
        ],
        explanation: [
          'Because Indian Sign Language is a visual language, establishing mutual visual attention and maintaining respectful communication habits ensures that Deaf conversation partners can follow every part of an exchange comfortably.',
          'Watch the official NCERT video on Deaf culture and wrapping up conversations below. You can also review the supplementary NCERT video on initiating conversation to see how respectful openings work in practice.',
        ],
        practiceFocus:
          'Watch the primary video first and note key cultural takeaways about respectful visual communication and closing an interaction.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.deafCultureWrappingUp.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.deafCultureWrappingUp.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official NCERT video covering Deaf culture perspectives and wrapping up interactions in ISL.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.deafCultureWrappingUp.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.deafCultureWrappingUp.embedUrl,
        },
        supplementaryVideos: [
          {
            status: 'verified',
            coverage: 'supplementary',
            title: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.title,
            expectedSource: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.source,
            attribution: STANDARD_ATTRIBUTION,
            referenceNote:
              'Supplementary material illustrating how learners initiate respectful visual conversations in ISL.',
            watchUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.watchUrl,
            embedUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.embedUrl,
          },
        ],
      },
      {
        id: 'greetings-2',
        courseId: 'greetings',
        lessonNumber: 2,
        title: 'Greetings and Salutations in Indian Sign Language',
        duration: '12 min',
        introduction:
          'This lesson introduces basic greetings in Indian Sign Language, helping beginners observe authentic greeting signs and polite salutations presented by ISLRTC.',
        objectives: [
          'Observe basic greetings and polite salutations in Indian Sign Language.',
          'Distinguish formal and informal greeting contexts in ISL.',
          'Notice how natural expression accompanies polite greetings.',
        ],
        explanation: [
          'Greetings in ISL pair manual signs with natural facial expression to convey warmth and respect across classroom, family, and community settings.',
          'Watch the official ISLRTC video directly in the player below to observe authentic greeting demonstrations without relying on unverified descriptions.',
        ],
        practiceFocus:
          'Watch the ISLRTC video closely and note everyday settings where formal or informal greetings apply.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.greetingsAndSalutations.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.greetingsAndSalutations.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official ISLRTC instructional video introducing basic greetings in Indian Sign Language.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.greetingsAndSalutations.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.greetingsAndSalutations.embedUrl,
        },
      },
      {
        id: 'greetings-3',
        courseId: 'greetings',
        lessonNumber: 3,
        title: 'Introducing Yourself & Conversational Closings',
        duration: '12 min',
        introduction:
          'Observe how beginners open conversations and introduce themselves in Indian Sign Language using the official NCERT instructional video.',
        objectives: [
          'Watch how basic conversational openings and introductions are presented in ISL.',
          'Connect visual attention habits with introductory dialogue.',
          'Explore continued structured study through the official ISLRTC self-learning course.',
        ],
        explanation: [
          'Starting a conversation smoothly helps both speakers feel comfortable. The NCERT Initiating Conversation video demonstrates introductory exchanges in ISL so you can observe natural pacing and conversational flow.',
          'For further structured practice beyond this lesson, consult the official ISLRTC self-learning course linked in Additional Resources below.',
        ],
        practiceFocus:
          'Review the NCERT Initiating Conversation video and outline the steps you would use to introduce yourself politely.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official NCERT lesson on initiating conversations and introductory exchanges in ISL.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.embedUrl,
        },
        additionalResources: [
          {
            title: 'Official ISLRTC Self-Learning Course',
            source: 'ISLRTC, Government of India',
            description:
              'Explore official self-learning modules and beginner Indian Sign Language materials published by ISLRTC.',
            url: 'https://islrtc.nic.in/',
          },
        ],
      },
    ],
  },
  {
    id: 'isl-alphabets',
    title: 'ISL Alphabets',
    description:
      'Explore the official ISLRTC manual alphabet resource and build familiarity with fingerspelling foundations in Indian Sign Language.',
    level: 'Beginner',
    estimatedHours: '2 hrs',
    lessons: [
      {
        id: 'alphabets-1',
        courseId: 'isl-alphabets',
        lessonNumber: 1,
        title: 'The Two-Handed ISL Manual Alphabet & Signing Space',
        duration: '12 min',
        introduction:
          'This lesson introduces the Indian Sign Language manual alphabet using the official ISLRTC instructional video.',
        objectives: [
          'Observe the Indian Sign Language manual alphabet as presented by ISLRTC.',
          'Recognize the two-handed nature of the ISL manual alphabet.',
          'Follow the visual examples directly from the verified ISLRTC resource.',
        ],
        explanation: [
          'Indian Sign Language uses a two-handed manual alphabet system. Watching the official ISLRTC presentation ensures you observe authentic letter formation directly from verified instruction.',
          'Use the video player below to study each demonstration carefully at your own pace.',
        ],
        practiceFocus:
          'Watch the official ISLRTC Manual Alphabet video and pause as needed to observe each letter clearly.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official ISLRTC video introducing the Indian Sign Language manual alphabet.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.embedUrl,
        },
      },
      {
        id: 'alphabets-2',
        courseId: 'isl-alphabets',
        lessonNumber: 2,
        title: 'Rhythm, Pacing & Visual Clarity in Fingerspelling',
        duration: '14 min',
        introduction:
          'A dedicated verified video specifically for fingerspelling rhythm and pacing has not yet been added. The official ISLRTC Manual Alphabet video is provided below as supplementary material.',
        objectives: [
          'Understand why steady pacing and clarity support readable fingerspelling.',
          'Review the official ISLRTC Manual Alphabet video as supplementary visual reference.',
          'Identify areas where dedicated expert-reviewed pacing instruction is still forthcoming.',
        ],
        explanation: [
          'Clear, deliberate pacing helps learners transition smoothly between individual manual alphabet forms without rushing. At this stage, a dedicated verified video focusing specifically on rhythm and pacing has not yet been added.',
          'You may use the embedded ISLRTC Manual Alphabet video as supplementary material to observe the manual alphabet while awaiting dedicated pacing demonstrations.',
        ],
        practiceFocus:
          'Review the supplementary ISLRTC Manual Alphabet video slowly and take note of comfortable transition habits.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'supplementary',
          title: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Supplementary material only: this video introduces the ISL manual alphabet; a dedicated verified video for rhythm and pacing has not yet been added.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.embedUrl,
        },
        expertMaterialNotice: 'Additional expert-reviewed learning material will be added.',
      },
      {
        id: 'alphabets-3',
        courseId: 'isl-alphabets',
        lessonNumber: 3,
        title: 'Reading Fingerspelled Names & Proper Nouns',
        duration: '12 min',
        introduction:
          'This lesson outlines how fingerspelling relates to personal names and proper nouns. The ISLRTC Manual Alphabet video is included below as supplementary material only and does not independently teach reading names or proper nouns.',
        objectives: [
          'Recognize situations where names and proper nouns may be fingerspelled.',
          'Use the ISLRTC Manual Alphabet video as supplementary reference for letter forms.',
          'Prepare for future dedicated receptive-reading practice clips.',
        ],
        explanation: [
          'In everyday communication, proper nouns such as personal names or place names may rely on fingerspelling alongside lexical signs. Reading full fingerspelled words takes guided practice over time.',
          'The embedded ISLRTC Manual Alphabet video is provided as supplementary material so you can review individual alphabet letters; it does not independently teach reading names or proper nouns.',
        ],
        practiceFocus:
          'List three proper nouns you encounter regularly and cross-check their letters using the supplementary Manual Alphabet video.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'supplementary',
          title: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Supplementary material only: introduces the ISL manual alphabet and does not independently teach reading fingerspelled names or proper nouns.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.manualAlphabet.embedUrl,
        },
        expertMaterialNotice: 'Additional expert-reviewed learning material will be added.',
      },
    ],
  },
  {
    id: 'numbers',
    title: 'ISL Numbers',
    description:
      'Explore everyday surroundings context in ISL alongside official ISLRTC dictionary references for numbers, dates, and daily quantities.',
    level: 'Beginner',
    estimatedHours: '1.5 hrs',
    lessons: [
      {
        id: 'numbers-1',
        courseId: 'numbers',
        lessonNumber: 1,
        title: 'Units, Palm Orientation & Clear Counting Posture',
        duration: '10 min',
        introduction:
          'The NCERT Surroundings in ISL video is provided below as supplementary material. It does not cover every technical aspect of palm orientation or counting posture.',
        objectives: [
          'Recognize the importance of clear visual presentation when communicating numbers.',
          'Explore everyday context through the supplementary NCERT Surroundings in ISL video.',
          'Identify technical counting details reserved for upcoming expert-reviewed lessons.',
        ],
        explanation: [
          'Clear hand visibility and steady framing help viewers recognize numerical concepts accurately. Because this introductory stage does not yet include a dedicated technical counting video, we avoid inventing unverified posture rules.',
          'Watch the NCERT Surroundings in ISL video below as supplementary material to observe natural ISL communication in context.',
        ],
        practiceFocus:
          'Watch the supplementary NCERT video and note where numbers or counting references appear naturally.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'supplementary',
          title: OFFICIAL_VIDEO_RESOURCES.surroundings.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.surroundings.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Supplementary material only: explores surroundings vocabulary in ISL and does not cover every technical aspect of palm orientation or counting posture.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.embedUrl,
        },
        expertMaterialNotice: 'Additional expert-reviewed learning material will be added.',
      },
      {
        id: 'numbers-2',
        courseId: 'numbers',
        lessonNumber: 2,
        title: 'Compound Numbers, Dates & Clock Times',
        duration: '12 min',
        introduction:
          'Explore everyday contexts using the official NCERT Surroundings in ISL video alongside the official ISLRTC dictionary for verified number, date, and time vocabulary.',
        objectives: [
          'Observe everyday ISL usage in the official NCERT Surroundings in ISL video.',
          'Understand how context supports interpreting numbers, dates, and clock times.',
          'Use the official ISLRTC dictionary as an additional verified vocabulary resource.',
        ],
        explanation: [
          'Numbers, dates, and times frequently appear in real-world contexts such as schedules, appointments, and daily environments. Observing authentic signed examples alongside verified dictionary entries helps connect vocabulary to everyday situations.',
          'Watch the NCERT Surroundings in ISL video below and consult the official ISLRTC dictionary resource for verified signs covering dates, days, and time expressions.',
        ],
        practiceFocus:
          'Watch the NCERT Surroundings in ISL video and look up two time or date terms in the official ISLRTC dictionary.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.surroundings.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.surroundings.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official NCERT video exploring surroundings vocabulary and everyday ISL context.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.embedUrl,
        },
        additionalResources: [
          {
            title: 'Official ISLRTC Indian Sign Language Dictionary',
            source: 'ISLRTC, Government of India',
            description:
              'Verified dictionary resource for looking up standardized ISL vocabulary including numbers, dates, and time terms.',
            url: 'https://islrtc.nic.in/',
          },
        ],
      },
      {
        id: 'numbers-3',
        courseId: 'numbers',
        lessonNumber: 3,
        title: 'Everyday Quantities, Currency & Phone Digits',
        duration: '12 min',
        introduction:
          'This lesson pairs the NCERT Surroundings in ISL video as supplementary material with the official ISLRTC dictionary resource. Dedicated lessons for currency and digit sequences are still forthcoming.',
        objectives: [
          'Distinguish verified ISLRTC dictionary vocabulary from topics not yet covered by dedicated videos.',
          'Observe everyday context through the supplementary NCERT Surroundings in ISL video.',
          'Locate standardized number and currency entries in the official ISLRTC dictionary.',
        ],
        explanation: [
          'Everyday interactions such as shopping, sharing contact digits, or discussing quantities depend on clear vocabulary. Where verified dictionary entries exist in the official ISLRTC dictionary, learners can check standardized signs directly.',
          'The NCERT Surroundings in ISL video below serves as supplementary context only; dedicated expert-reviewed instruction specifically covering currency and multi-digit sequences is not yet included here.',
        ],
        practiceFocus:
          'Compare verified dictionary entries in the ISLRTC portal with the everyday situations you encounter most often.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'supplementary',
          title: OFFICIAL_VIDEO_RESOURCES.surroundings.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.surroundings.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Supplementary material only: provides everyday surroundings context while dedicated currency and digit-sequence lessons remain forthcoming.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.surroundings.embedUrl,
        },
        additionalResources: [
          {
            title: 'Official ISLRTC Dictionary (Verified Vocabulary vs. Uncovered Topics)',
            source: 'ISLRTC, Government of India',
            description:
              'Use the official ISLRTC dictionary for verified vocabulary items (numbers, common terms). Structured lessons on currency conventions and phone-digit pacing are not yet covered in this course.',
            url: 'https://islrtc.nic.in/',
          },
        ],
        expertMaterialNotice: 'Additional expert-reviewed learning material will be added.',
      },
    ],
  },
  {
    id: 'everyday-communication',
    title: 'Everyday ISL Communication',
    description:
      'Build comfort with conversational flow, asking everyday questions, and sharing information across daily ISL interactions.',
    level: 'Beginner – Intermediate',
    estimatedHours: '2.5 hrs',
    lessons: [
      {
        id: 'everyday-1',
        courseId: 'everyday-communication',
        lessonNumber: 1,
        title: 'Non-Manual Signals & Facial Grammar Foundations',
        duration: '12 min',
        introduction:
          'The NCERT Sustaining Conversation in ISL video is provided below as supplementary material. It does not claim to fully explain facial grammar.',
        objectives: [
          'Notice how facial expression and posture accompany everyday signed conversation.',
          'Review the NCERT Sustaining Conversation in ISL video as supplementary material.',
          'Prepare for dedicated expert-reviewed facial grammar instruction.',
        ],
        explanation: [
          'Visual communication in Indian Sign Language involves both manual signs and natural facial expressions observed during conversation.',
          'The embedded NCERT Sustaining Conversation in ISL video is provided as supplementary material so you can observe natural conversational interaction; a comprehensive breakdown of facial grammar is not claimed by this video alone.',
        ],
        practiceFocus:
          'Watch the supplementary NCERT Sustaining Conversation video and observe how signers remain visually engaged.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'supplementary',
          title: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Supplementary material only: demonstrates sustaining conversation in ISL and does not independently cover all aspects of facial grammar.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.embedUrl,
        },
        expertMaterialNotice: 'Additional expert-reviewed learning material will be added.',
      },
      {
        id: 'everyday-2',
        courseId: 'everyday-communication',
        lessonNumber: 2,
        title: 'Framing Wh-Questions & Yes/No Questions',
        duration: '14 min',
        introduction:
          'An introductory overview of asking everyday questions in Indian Sign Language, paired with the official NCERT Sustaining Conversation in ISL video.',
        objectives: [
          'Understand the role of questions in keeping an everyday ISL conversation going.',
          'Observe conversational exchanges in the official NCERT Sustaining Conversation in ISL video.',
          'Distinguish yes/no curiosity from open-ended information requests in daily communication.',
        ],
        explanation: [
          'Questions help learners move beyond single greetings into two-way dialogue—whether confirming simple details (yes/no questions) or asking about people, places, and activities (Wh-questions such as who, what, where, and when).',
          'Watch the NCERT Sustaining Conversation in ISL video below to observe authentic ISL conversational flow without assuming unverified grammatical rules.',
        ],
        practiceFocus:
          'Note two everyday questions you would like to ask in a friendly classroom conversation after watching the NCERT video.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official NCERT video demonstrating how learners sustain two-way conversation in ISL.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.sustainingConversation.embedUrl,
        },
      },
      {
        id: 'everyday-3',
        courseId: 'everyday-communication',
        lessonNumber: 3,
        title: 'Campus, Family & Community Dialogue Structure',
        duration: '14 min',
        introduction:
          'Observe everyday sharing and community conversations in ISL using the NCERT Sharing More video, alongside NCERT Initiating Conversation as supplementary material.',
        objectives: [
          'Observe how speakers share additional details in everyday ISL conversations.',
          'Relate video examples to common campus, family, and community scenarios.',
          'Combine opening conversations with sharing information naturally.',
        ],
        explanation: [
          'Everyday conversations at school, at home with family, or in community spaces often begin with a simple greeting and expand as people share more about their day, interests, or plans.',
          'Watch the NCERT Sharing More video below, and refer to the supplementary NCERT Initiating Conversation video to see how everyday dialogues connect from start to continuation.',
        ],
        practiceFocus:
          'Identify one campus scenario (asking a classmate about schedule) and one family scenario (sharing what you learned today) to connect with the videos.',
        islrtcVideo: {
          status: 'verified',
          coverage: 'direct',
          title: OFFICIAL_VIDEO_RESOURCES.sharingMore.title,
          expectedSource: OFFICIAL_VIDEO_RESOURCES.sharingMore.source,
          attribution: STANDARD_ATTRIBUTION,
          referenceNote:
            'Official NCERT video demonstrating how learners share more details in everyday ISL communication.',
          watchUrl: OFFICIAL_VIDEO_RESOURCES.sharingMore.watchUrl,
          embedUrl: OFFICIAL_VIDEO_RESOURCES.sharingMore.embedUrl,
        },
        supplementaryVideos: [
          {
            status: 'verified',
            coverage: 'supplementary',
            title: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.title,
            expectedSource: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.source,
            attribution: STANDARD_ATTRIBUTION,
            referenceNote:
              'Supplementary material connecting conversational openings with everyday sharing.',
            watchUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.watchUrl,
            embedUrl: OFFICIAL_VIDEO_RESOURCES.initiatingConversation.embedUrl,
          },
        ],
      },
    ],
  },
];

export const ALL_LESSONS: LessonItem[] = COURSE_CATEGORIES.flatMap(
  (course) => course.lessons,
);

export const SAMPLE_CLASSES: ClassSession[] = [
  {
    id: 'cls-greetings-101',
    courseTitle: 'ISL Greetings & Deaf Culture Orientation',
    instructor: 'Ananya Deshmukh',
    schedule: 'Mon & Wed · 6:00 PM IST',
    format: 'Guided Cohort Session',
    status: 'Active',
    nextTopic: 'Visual attention cues and polite opening phrases',
  },
  {
    id: 'cls-alphabets-102',
    courseTitle: 'ISL Fingerspelling Foundations',
    instructor: 'Rohan Kulkarni',
    schedule: 'Tue & Thu · 7:00 PM IST',
    format: 'Interactive Workshop',
    status: 'Active',
    nextTopic: 'Steady rhythm and two-handed signing space',
  },
  {
    id: 'cls-everyday-201',
    courseTitle: 'Everyday ISL Communication Lab',
    instructor: 'Meera Nair',
    schedule: 'Sat · 11:00 AM IST',
    format: 'Practice Clinic',
    status: 'Upcoming',
    nextTopic: 'Question framing with non-manual markers',
  },
];

export const SAMPLE_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-1',
    title: 'Self-Introduction & Visual Etiquette Plan',
    courseCategory: 'ISL Greetings',
    instructions:
      'Review Lesson 1 and Lesson 3 in ISL Greetings. Outline your three-part beginner introduction (visual attention check, greeting context, and polite closing) and note one Deaf culture etiquette habit you will practice.',
    reflectionPrompt:
      'Write your 3-part introduction plan and one visual etiquette habit you want to remember:',
    checklist: [
      'Confirm camera or mirror framing includes upper chest, shoulders, and face.',
      'Plan a respectful way to gain visual attention before signing.',
      'Draft your Greeting → Name → Closing sequence.',
    ],
    dueDate: 'Dec 22, 2026',
    estimatedTime: '15 min',
  },
  {
    id: 'asg-2',
    title: 'Two-Handed Fingerspelling Readiness Note',
    courseCategory: 'ISL Alphabets',
    instructions:
      'Complete Lesson 1 and Lesson 2 in ISL Alphabets. Identify your dominant hand, choose three proper nouns (such as your name and city) for paced practice, and reflect on keeping steady signing space.',
    reflectionPrompt:
      'Record your dominant hand choice and the 3 proper nouns you selected for paced practice:',
    checklist: [
      'Identify dominant (active) vs. non-dominant (base) hand.',
      'Select 3 personal or local proper nouns to practice at steady tempo.',
      'Check that hands stay relaxed at chest level without blocking your face.',
    ],
    dueDate: 'Dec 25, 2026',
    estimatedTime: '20 min',
  },
  {
    id: 'asg-3',
    title: 'Daily Numbers & Context Inventory',
    courseCategory: 'ISL Numbers',
    instructions:
      'Identify three real-life situations where you need numbers in ISL (e.g., class start time, transit route, or price) and note what context clue helps clarify each number.',
    reflectionPrompt:
      'List 3 everyday number situations and the context indicator for each:',
    checklist: [
      'Pick one time-of-day example and one calendar date example.',
      'Practice grouping a 10-digit phone number with natural pauses.',
    ],
    dueDate: 'Dec 28, 2026',
    estimatedTime: '15 min',
  },
  {
    id: 'asg-4',
    title: 'Non-Manual Signals Observation Log',
    courseCategory: 'Everyday ISL Communication',
    instructions:
      'Reflect on how eyebrow movement, eye gaze, and head posture change meaning in visual communication compared to spoken tone of voice.',
    reflectionPrompt:
      'Describe how facial grammar supports clarity when asking a question in ISL:',
    checklist: [
      'Compare how Wh-questions and Yes/No questions feel different visually.',
      'Note why listeners focus near the signer’s face.',
    ],
    dueDate: 'Dec 30, 2026',
    estimatedTime: '15 min',
  },
];

export const QUIZZES: QuizItem[] = [
  {
    id: 'quiz-isl-foundations',
    title: 'Beginner ISL Foundations Quiz',
    category: 'Beginner Foundations',
    level: 'Beginner',
    timeLimit: '8 min',
    description:
      'Check your understanding of Deaf culture etiquette, two-handed ISL fingerspelling, number context, and non-manual signals.',
    questions: [
      {
        id: 'q-found-1',
        prompt:
          'Before starting a signed conversation in Indian Sign Language, what should you establish first?',
        options: [
          'Speak aloud while gesturing rapidly',
          'Mutual visual attention and clear eye contact',
          'Stand behind the person and tap repeatedly',
          'Fingerspell every word of your sentence',
        ],
        correctIndex: 1,
        explanation:
          'Because ISL is a visual language, establishing mutual eye contact and a clear sightline ensures your greeting and message are not missed.',
      },
      {
        id: 'q-found-2',
        prompt:
          'How does the standard ISL manual alphabet differ from American Sign Language (ASL) fingerspelling?',
        options: [
          'ISL uses a primarily two-handed manual alphabet',
          'ISL does not use fingerspelling for names',
          'ISL only uses facial expressions for letters',
          'ISL fingerspelling must be performed behind the back',
        ],
        correctIndex: 0,
        explanation:
          'Indian Sign Language uses a two-handed manual alphabet where one hand acts as the active dominant hand and the other serves as the steady base hand.',
      },
      {
        id: 'q-found-3',
        prompt:
          'When practicing ISL fingerspelling as a beginner, which habit is most important for readability?',
        options: [
          'Moving as fast as possible from letter to letter',
          'Covering your face so only your fingers are visible',
          'Maintaining steady rhythm and crisp letter transitions in front of your chest',
          'Switching your dominant hand on every vowel',
        ],
        correctIndex: 2,
        explanation:
          'Steady pacing, consistent hand dominance, and keeping both hands comfortably in the upper-chest signing space keep your face visible and make fingerspelling easy to read.',
      },
      {
        id: 'q-found-4',
        prompt:
          'What are "non-manual signals" (NMS) in Indian Sign Language?',
        options: [
          'Text messages sent after a class',
          'Grammatical cues expressed through facial expressions, eyebrow posture, head tilt, and eye gaze',
          'Hand shapes used exclusively for numbers above 100',
          'Audio recordings played alongside signing',
        ],
        correctIndex: 1,
        explanation:
          'Non-manual signals—such as eyebrow position, head nods/shakes, and gaze—are an essential grammatical layer of ISL alongside manual signs.',
      },
      {
        id: 'q-found-5',
        prompt:
          'Where do Wh-question signs (such as Who, What, Where, When) typically appear in natural ISL sentence structure?',
        options: [
          'Always omitted from questions',
          'Only written down on paper',
          'Commonly toward the end after introducing the topic, paired with question facial grammar',
          'Whispered while signing unrelated words',
        ],
        correctIndex: 2,
        explanation:
          'ISL often follows a topic-first structure, introducing the subject before placing the Wh-question sign near the end along with appropriate eyebrow posture.',
      },
      {
        id: 'q-found-6',
        prompt:
          'Which organization serves as India’s national authority for standardized ISL dictionaries and verified educational video resources?',
        options: [
          'ISLRTC (Indian Sign Language Research and Training Centre)',
          'A random automated gesture generator',
          'Regional weather bureaus',
          'Unverified social media memes',
        ],
        correctIndex: 0,
        explanation:
          'ISLRTC (Indian Sign Language Research and Training Centre) develops standardized ISL dictionaries, curricula, and authentic video learning materials.',
      },
    ],
  },
  {
    id: 'quiz-greetings',
    title: 'ISL Greetings & Etiquette Checkpoint',
    category: 'ISL Greetings',
    level: 'Beginner',
    timeLimit: '5 min',
    description:
      'Review respectful attention-getting habits, formal vs. casual greetings, and beginner self-introduction flow.',
    questions: [
      {
        id: 'q-greet-1',
        prompt:
          'Why should your hands remain below your face in the neutral signing space during greetings?',
        options: [
          'So your facial expression and eye contact stay unobstructed',
          'To hide your shoulders from the listener',
          'Because facial expression has no meaning in ISL',
          'To make fingerspelling invisible',
        ],
        correctIndex: 0,
        explanation:
          'Keeping signs at upper-chest height ensures your face and non-manual expressions remain clearly visible throughout the greeting.',
      },
      {
        id: 'q-greet-2',
        prompt:
          'Which sequence describes a clear, polite beginner self-introduction in ISL?',
        options: [
          'Turn away → Sign quickly → Leave immediately',
          'Visual attention → Opening greeting → Name introduction → Polite closing',
          'Skip greeting → Start counting numbers',
          'Cover eyes → Fingerspell city name only',
        ],
        correctIndex: 1,
        explanation:
          'Establishing visual attention, offering a greeting, sharing your name, and closing politely creates a natural conversational flow.',
      },
      {
        id: 'q-greet-3',
        prompt:
          'In a group setting, what is a respectful way to gain a Deaf person’s visual attention?',
        options: [
          'Snap your fingers loudly behind their ear',
          'Enter their sightline calmly or use a gentle, appropriate cue',
          'Wave aggressively inches from their eyes',
          'Avoid getting attention and start signing anyway',
        ],
        correctIndex: 1,
        explanation:
          'Stepping calmly into someone’s visual field or using a gentle, culturally respectful cue ensures polite communication.',
      },
    ],
  },
  {
    id: 'quiz-alphabets',
    title: 'ISL Alphabets & Fingerspelling Check',
    category: 'ISL Alphabets',
    level: 'Beginner',
    timeLimit: '5 min',
    description:
      'Verify core principles of hand dominance, signing space, and reading fingerspelled names.',
    questions: [
      {
        id: 'q-alpha-1',
        prompt:
          'In two-handed ISL fingerspelling, what is the role of your non-dominant hand?',
        options: [
          'It stays behind your back at all times',
          'It acts as the steady base hand supporting letter shapes',
          'It changes roles after every consonant',
          'It holds a printed alphabet card',
        ],
        correctIndex: 1,
        explanation:
          'Consistency between your active dominant hand and your steady base hand helps viewers read each letter accurately.',
      },
      {
        id: 'q-alpha-2',
        prompt:
          'When is fingerspelling most commonly used in everyday ISL conversations?',
        options: [
          'For every single pronoun and verb',
          'For personal names, city names without local signs, and acronyms',
          'Only when signing numbers from 1 to 5',
          'Never under any circumstances',
        ],
        correctIndex: 1,
        explanation:
          'Natural ISL uses dedicated lexical signs for everyday vocabulary and reserves fingerspelling primarily for proper nouns, acronyms, or new terms.',
      },
      {
        id: 'q-alpha-3',
        prompt:
          'What helps a viewer distinguish between a fingerspelled first name and last name?',
        options: [
          'A brief, clean pause between the two words',
          'Bouncing both hands up and down continuously',
          'Turning sideways mid-word',
          'Closing your eyes while spelling',
        ],
        correctIndex: 0,
        explanation:
          'A short, clean pause marks word boundaries without disrupting steady rhythm.',
      },
    ],
  },
  {
    id: 'quiz-everyday',
    title: 'Numbers & Everyday Dialogue Review',
    category: 'Everyday ISL Communication',
    level: 'Beginner',
    timeLimit: '6 min',
    description:
      'Check how numerical context, digit grouping, and topic-comment framing improve everyday clarity.',
    questions: [
      {
        id: 'q-every-1',
        prompt:
          'How can you make a 10-digit phone number easier to read in ISL?',
        options: [
          'Sign all ten digits as fast as possible with no breaks',
          'Group the digits with brief, deliberate pauses between segments',
          'Sign the digits backwards',
          'Hide your palm orientation',
        ],
        correctIndex: 1,
        explanation:
          'Grouping long digit strings with short pauses prevents visual overload and reduces transcription errors.',
      },
      {
        id: 'q-every-2',
        prompt:
          'Why is establishing context (such as "time" or "price") before a number helpful?',
        options: [
          'It immediately clarifies what the number represents',
          'It eliminates the need for eye contact',
          'It replaces all vocabulary signs',
          'It turns every number into an alphabet letter',
        ],
        correctIndex: 0,
        explanation:
          'Providing context early tells the listener whether an upcoming number refers to clock time, calendar dates, currency, or quantities.',
      },
      {
        id: 'q-every-3',
        prompt:
          'In an everyday ISL group conversation, how do you signal you are ready to take a turn?',
        options: [
          'Interrupt directly in front of someone’s hands',
          'Wait until the current signer finishes and rests their hands, then make eye contact',
          'Walk out of the room',
          'Look down at the floor',
        ],
        correctIndex: 1,
        explanation:
          'Visual turn-taking relies on watching for the current signer to conclude and establishing eye contact before starting your response.',
      },
    ],
  },
];

export const INITIAL_TUTOR_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    sender: 'tutor',
    content:
      'Welcome to the ISL Pathway AI Tutor! Ask me to explain an ISL word or phrase, clarify ISL grammar and non-manual signals, discuss Deaf culture etiquette, summarize lessons, or generate beginner practice exercises.',
    timestamp: 'Ready',
    isPreviewNotice: true,
  },
];

export function calculateCourseProgress(
  course: CourseCategory,
  completedLessonIds: string[],
): { completedCount: number; totalCount: number; percent: number } {
  const totalCount = course.lessons.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  const completedSet = new Set(completedLessonIds);
  const completedCount = course.lessons.filter((lesson) =>
    completedSet.has(lesson.id),
  ).length;
  const percent = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percent };
}

export function calculateOverallProgress(completedLessonIds: string[]): {
  completedCount: number;
  totalCount: number;
  percent: number;
} {
  const totalCount = ALL_LESSONS.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  const validIds = new Set(ALL_LESSONS.map((l) => l.id));
  const completedCount = new Set(
    completedLessonIds.filter((id) => validIds.has(id)),
  ).size;
  const percent = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percent };
}

export function getNextRecommendedLesson(
  enrolledCourseIds: string[],
  completedLessonIds: string[],
): { course: CourseCategory; lesson: LessonItem } {
  const completedSet = new Set(completedLessonIds);
  const prioritizedCourses = [
    ...COURSE_CATEGORIES.filter((c) => enrolledCourseIds.includes(c.id)),
    ...COURSE_CATEGORIES.filter((c) => !enrolledCourseIds.includes(c.id)),
  ];

  for (const course of prioritizedCourses) {
    const next = course.lessons.find((lesson) => !completedSet.has(lesson.id));
    if (next) {
      return { course, lesson: next };
    }
  }

  const fallbackCourse = prioritizedCourses[0] ?? COURSE_CATEGORIES[0];
  return {
    course: fallbackCourse,
    lesson: fallbackCourse.lessons[0],
  };
}

export function scoreQuizAttempt(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
): {
  unansweredCount: number;
  correctCount: number;
  totalCount: number;
  scorePercent: number;
} {
  const totalCount = questions.length;
  let unansweredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const choice = selectedAnswers[q.id];
    if (typeof choice !== 'number') {
      unansweredCount += 1;
    } else if (choice === q.correctIndex) {
      correctCount += 1;
    }
  }

  const scorePercent =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    unansweredCount,
    correctCount,
    totalCount,
    scorePercent,
  };
}

export function filterAssignments(
  items: AssignmentItem[],
  progressById: Record<string, AssignmentProgressRecord>,
  filter: 'All' | 'Pending' | 'Completed',
): AssignmentItem[] {
  if (filter === 'All') return items;
  return items.filter((item) => {
    const status = progressById[item.id]?.status ?? 'Pending';
    return status === filter;
  });
}

export function filterQuizzes(items: QuizItem[], category: string): QuizItem[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function computeQuizAverage(attempts: QuizAttemptRecord[]): number | null {
  if (attempts.length === 0) return null;
  const bestByQuiz = new Map<string, number>();
  for (const attempt of attempts) {
    const prev = bestByQuiz.get(attempt.quizId);
    if (prev === undefined || attempt.scorePercent > prev) {
      bestByQuiz.set(attempt.quizId, attempt.scorePercent);
    }
  }
  const scores = Array.from(bestByQuiz.values());
  const sum = scores.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / scores.length);
}
