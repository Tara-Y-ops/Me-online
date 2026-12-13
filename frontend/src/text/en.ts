// English interface text. Typed as Text, so it must have every key in zh.ts.
// Attribute names are the Big Five domains, matching the Chinese names.
// Calm is shown as Emotional Stability, since higher means calmer.

import type { Text } from './zh';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "1 check-in", "2 check-ins".
function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export const EN: Text = {
  appName: 'Me Online',

  back: 'Back',

  languageSwitch: {
    label: '翻译',
    ariaLabel: '切换到中文',
  },

  tabs: {
    today: 'Today',
    book: 'Book',
    profile: 'Profile',
  },
  screenTitles: {
    book: 'Book',
  },

  attributeNames: {
    curiosity: 'Openness',
    discipline: 'Conscientiousness',
    socialEnergy: 'Extraversion',
    warmth: 'Agreeableness',
    calm: 'Emotional Stability',
  },

  attributePoles: {
    curiosity: { low: 'Conventional', high: 'Open' },
    discipline: { low: 'Easygoing', high: 'Conscientious' },
    socialEnergy: { low: 'Introverted', high: 'Extraverted' },
    warmth: { low: 'Independent', high: 'Agreeable' },
    calm: { low: 'Sensitive', high: 'Stable' },
  },

  neutral: 'Neutral',

  questKind: {
    stretch: 'Stretch',
    home: 'Comfort zone',
  },

  welcome: {
    tagline: [
      'Three small real-world quests a day. Try one, then say how it felt.',
      'Over time, find out what you really like and dislike.',
    ],
    sampleLabel: 'Sample quest',
    sampleQuestTitle: "Order something new at a place you've never been",
    sampleQuestTime: 'About 30 min',
    signUp: 'Sign up',
    signIn: 'Sign in',
    guest: 'Continue as a guest',
  },

  consent: {
    title: 'Before you start',
    heading: 'This is a one-week test',
    paragraphs: [
      'Only you and the researcher can see your check-ins and notes. They are never made public or shared.',
      'After the test, you can ask for all your data to be deleted at any time.',
      'The results are game values, not a personality diagnosis.',
    ],
    checkbox: 'I understand and agree to take part',
    continue: 'Agree and continue',
  },

  name: {
    title: 'Name your character',
    examples: 'For example: Bell, Teddy, Moss',
    quizIntro: "Next come 15 questions that set your character's starting values.",
    start: 'Start the quiz',
  },

  quiz: {
    title: 'Character quiz',
    progress: (current, total) => `Question ${current} of ${total}`,
    stem: 'I am someone who…',
    previous: 'Previous',
    next: 'Next',
    finish: 'Finish',
  },

  quizForms: {
    short: '15-item short form',
    full: '60-item full form',
  },

  retake: {
    title: 'Retake the quiz',
    current: (result) => `Current result: ${result}`,
    unfinishedTitle: "There's an unfinished round",
    unfinishedProgress: (form, answered, total) => `${form} · ${answered} / ${total} answered`,
    resume: 'Continue',
    startHeading: 'Start a new round',
    minutes: { short: 'About 3 minutes', full: 'About 12 minutes, more detailed' },
    note: "A new round asks every item again. Your current result stays until you finish. Today's quests stay the same; the new result is used from the next 4:00 a.m. refresh.",
    replaceNote: "Once you start a new round, the unfinished one can't be continued.",
    start: 'Start',
  },

  result: {
    title: 'Your starting character',
    note: "Neither side is better, just a different style. This is where the game starts, not a diagnosis.",
    next: 'Next',
  },

  selfCheck: {
    title: 'Does this sound like you?',
    intro: 'Look at these results. Do they match how you see yourself?',
    options: { yes: 'Very true', partly: 'Mostly true', no: 'Not true' },
    next: 'Next',
  },

  questStyle: {
    title: 'How do you want to play?',
    styleQuestion: 'Which quests do you want more of?',
    options: {
      comfort: { title: 'Play to your strengths', description: 'Lean into the side you already know, at an easy pace' },
      explore: { title: 'Try a new side', description: "Do things you usually wouldn't and see how they feel" },
    },
    focusQuestion: 'What do you most want to learn about yourself?',
    focusHint: 'Pick 1–2. More stretch quests will come from these.',
    start: "Start today's quests",
    editTitle: 'Change quest style',
    editNote: "Changes apply from the next quest refresh. Today's quests stay the same.",
    save: 'Save',
  },

  todayTab: {
    greeting: 'A little newness today.',
    minutes: (minutes) => `About ${minutes} min`,
    checkIn: 'I did it',
    done: 'Done',
    swap: 'Swap',
    swapDisabled: 'Swapped today',
    allDoneTitle: "All of today's quests are done",
    allDoneNote: 'Three new quests arrive tomorrow at 4:00',
    viewHistory: "See today's check-ins",
  },

  questDetail: {
    title: 'Quest details',
    howTo: 'What to do',
    doneWhen: 'Done when',
    checkIn: 'I did it, check in',
  },

  checkIn: {
    title: 'Check in',
    feeling: 'How did it feel? (required)',
    reactions: { liked: 'Liked', okay: 'Okay', disliked: 'Disliked' },
    note: 'Want to say more? (optional)',
    notePlaceholder: 'Did anything surprise you while doing it?',
    noteUse: 'What you write is used for badges and weekly chapters',
    save: 'Save check-in',
  },

  weekProgress: {
    count: (n) => `${count(n, 'check-in')} this week`,
    toUnlock: (left) => `${count(left, 'more check-in')} to unlock this week's chapter`,
    unlocked: "This week's chapter is unlocked. It arrives next Monday.",
  },

  checkInResult: {
    title: 'Checked in!',
    saved: (pole) => `Saved · ${pole}`,
    writing: 'Writing…',
    done: 'Done',
  },

  book: {
    thisWeek: (range) => `This week · ${range}`,
    weekRange: (startMonth, startDay, endMonth, endDay) =>
      startMonth === endMonth
        ? `${MONTHS[startMonth - 1]} ${startDay} – ${endDay}`
        : `${MONTHS[startMonth - 1]} ${startDay} – ${MONTHS[endMonth - 1]} ${endDay}`,
    chapters: 'Weekly chapters',
    noChapters: 'Check in 3 times in a week, and that week\'s chapter arrives the next Monday.',
    checkInCount: (n) => count(n, 'check-in'),
    locked: 'Not unlocked',
    lockedNote: 'Fewer than 3 check-ins',
    writing: 'Writing this chapter…',
    unread: 'New chapter',
    momentHeading: 'A moment worth keeping',
    linkHeading: 'You, before',
    ideasHeading: 'Ideas for next week',
    ideasNote: "These are only ideas; they don't change your quests.",
    quizHeading: "This week's quiz result",
    badgeHeading: "This chapter's badge",
    syncedLater: (n) => `Synced later (${n})`,
    collapse: 'Collapse this chapter',
    expand: 'Expand this chapter',
    allCheckIns: 'All check-ins',
  },

  history: {
    title: 'History',
    date: (month, day) => `${MONTHS[month - 1]} ${day}`,
    note: (note) => `“${note}”`,
    emptyTitle: 'No check-ins yet',
    emptyNote: 'Finish a quest and it will show up here',
    goToday: "Go to today's quests",
    yourCheckIn: 'Your check-in',
  },

  auth: {
    title: 'Sign in to save progress',
    signInIntro: 'Sign in with email to keep your progress on any phone',
    signUpIntro: 'Create an account to keep your progress on any phone',
    tabs: { signIn: 'Sign in', signUp: 'Sign up' },
    email: 'Email',
    emailPlaceholder: 'name@example.com',
    password: 'Password',
    newPassword: 'Create a password',
    passwordPlaceholder: 'At least 8 characters',
    confirmPassword: 'Enter it again',
    confirmPlaceholder: 'Same as above',
    signIn: 'Sign in',
    signUp: 'Sign up and save progress',
    sending: 'Please wait…',
    skip: 'Not now, keep playing',
    errors: {
      invalidEmail: 'Enter a valid email',
      shortPassword: 'Use at least 8 characters',
      mismatch: "The passwords don't match",
      emailTaken: 'This email is already registered',
      wrongCredentials: 'Wrong email or password',
      network: "Couldn't connect. Please try again later.",
      unknown: 'Something went wrong. Please try again later.',
    },
  },

  editLook: {
    title: 'Edit look',
    cover: 'Cover',
    avatar: 'Avatar',
    coverOption: (n) => `Cover ${n}`,
    avatarOption: (n) => `Avatar ${n}`,
    presetNote: 'Pick from the presets. Uploading images is not supported.',
    save: 'Save',
  },

  profile: {
    showcase: 'Showcase',
    emptySlot: 'Empty',
    pages: { me: 'Me', badges: 'Badges' },
    badgesEmpty: "Check in 3 times in a week, and that week's badge arrives the next Monday",
    badgeCount: (n) => count(n, 'badge'),
  },

  badge: {
    title: 'Badge',
    inProgress: 'In progress; made once you are online',
    showcase: 'Put in the showcase',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    remove: 'Take out',
  },

  characterTab: {
    checkInCount: (n) => `${count(n, 'check-in')} so far`,
    quizResult: (form, date) => `${form} · ${date}`,
    completedOn: (date) => `Last completed ${date}`,
    percentNote: 'Neither side is better. Results change only after a new quiz.',
    retake: 'Retake',
  },

  settings: {
    title: 'Settings',
    open: 'Open settings',
    play: 'Play',
    questStyle: 'Quest style',
    focus: 'Focus attributes',
    focusValue: (attributeNames) => attributeNames.join(', '),
    playNote: 'Changes apply from the next 4:00 a.m. refresh',
    account: 'Account',
    signInSync: 'Sign in and sync',
    guest: 'Guest',
    general: 'General',
    language: 'Language',
    languageNote: "Switching language doesn't remake badges or chapters already created",
    signOut: 'Sign out',
  },
};
