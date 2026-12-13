// Chinese interface text, the default language. en.ts has the same keys.
// Wording follows the Sprint 1 wireframes.

import type { AttributeId, Pole } from '../game/attributes';

export const ZH = {
  appName: 'Me Online',

  // Shared labels.
  back: '返回',

  // The language button on every screen. It is labeled in the other
  // language, so a player who cannot read this one can still find it.
  languageSwitch: {
    label: 'Translate',
    ariaLabel: 'Switch to English',
  },

  // Labels in the bottom navigation bar.
  tabs: {
    today: '今日',
    book: '书',
    profile: '我的',
  },
  // Page titles at the top of each tab.
  screenTitles: {
    book: '书',
  },

  // Attribute names as shown in the wireframes.
  attributeNames: {
    curiosity: '开放性',
    discipline: '尽责性',
    socialEnergy: '外向性',
    warmth: '宜人性',
    calm: '情绪稳定性',
  } satisfies Record<AttributeId, string>,

  // The two poles of each attribute, low then high.
  attributePoles: {
    curiosity: { low: '保守', high: '开放' },
    discipline: { low: '随性', high: '尽责' },
    socialEnergy: { low: '内向', high: '外向' },
    warmth: { low: '独立', high: '宜人' },
    calm: { low: '敏感', high: '稳定' },
  } satisfies Record<AttributeId, Record<Pole, string>>,

  // Shown instead of a percentage when a score is exactly 50 at the start.
  neutral: '中立',

  // Quest card tags: a stretch quest or a home (comfort zone) quest.
  questKind: {
    stretch: '挑战',
    home: '舒适区',
  },

  // 01 Welcome
  welcome: {
    tagline: ['每天三个现实小任务，做完说说感受。', '慢慢发现你真正喜欢和不喜欢什么。'],
    sampleLabel: '示例任务',
    sampleQuestTitle: '去一家没去过的店点一样新东西',
    sampleQuestTime: '约 30 分钟',
    signUp: '注册',
    signIn: '登录',
    guest: '作为游客进入',
  },

  // 02 Consent
  consent: {
    title: '参加测试前',
    heading: '这是一个为期一周的小测试',
    paragraphs: [
      '你的打卡和备注只有你和研究者能看到，不会公开或分享给其他人。',
      '测试结束后，你可以随时要求删除全部数据。',
      '这些结果是游戏数值，不是人格诊断。',
    ],
    checkbox: '我已了解，并同意参加测试',
    continue: '同意并继续',
  },

  // 03 Name
  name: {
    title: '给角色起个名字',
    examples: '比如：铃铛、小熊、阿木',
    quizIntro: '接下来有 15 道题，用来生成角色的初始数值。',
    start: '开始测验',
  },

  // 04 Quiz item. Answer labels come from the official scale in game/quiz.ts.
  quiz: {
    title: '角色测验',
    progress: (current: number, total: number) => `第 ${current} / ${total} 题`,
    // Each item completes this sentence, as in the Chinese BFI-2 form.
    stem: '我是一个……的人',
    previous: '上一题',
    next: '下一题',
    finish: '完成',
  },

  // Names of the two quiz forms (PRD v2 FR-1.2).
  quizForms: {
    short: '15 题简版',
    full: '60 题完整版',
  },

  // Retake the quiz, opened from Profile (FR-1.2)
  retake: {
    title: '重新测验',
    current: (result: string) => `当前结果：${result}`,
    unfinishedTitle: '有一轮还没做完',
    unfinishedProgress: (form: string, answered: number, total: number) => `${form} · 已答 ${answered} / ${total}`,
    resume: '继续',
    startHeading: '开始新的一轮',
    minutes: { short: '约 3 分钟', full: '约 12 分钟，结果更细' },
    note: '新的一轮会重新问所有题目。做完之前，当前结果不会变。今天的任务也不会变，新结果从第二天 4:00 刷新开始用。',
    replaceNote: '开始新的一轮后，没做完的那一轮就不能再继续了。',
    start: '开始测验',
  },

  // 05 Initial character
  result: {
    title: '你的初始角色',
    note: '两边没有好坏，只是不同的风格。这是游戏起点，不是诊断。',
    next: '下一步',
  },

  // 05a Does this sound like you?
  selfCheck: {
    title: '这像你吗？',
    intro: '看看这些结果，和你对自己的感觉一样吗？',
    // Slider steps, left to right
    options: { yes: '非常符合', partly: '基本符合', no: '并不符合' },
    next: '下一步',
  },

  // 05b How do you want to play?
  questStyle: {
    title: '接下来想怎么玩？',
    styleQuestion: '你更想做哪种任务？',
    options: {
      comfort: { title: '多做顺手的事', description: '发挥你已经擅长的一面，轻松积累' },
      explore: { title: '试试新的一面', description: '去做平时不太会做的事，看看感觉如何' },
    },
    focusQuestion: '最想了解自己哪一方面？',
    focusHint: '选 1–2 个，之后的挑战任务会多从这里出',
    start: '开始今天的任务',
    // When changed later from the Character tab (FR-1.9)
    editTitle: '修改任务方向',
    editNote: '修改后从下一次刷新的任务开始生效，今天的任务不变',
    save: '保存',
  },

  // 06-08 Today tab
  todayTab: {
    greeting: '今天，试一点新鲜。',
    minutes: (minutes: number) => `约 ${minutes} 分钟`,
    checkIn: '我做到了',
    done: '已完成',
    swap: '换一个',
    swapDisabled: '今天已换过',
    allDoneTitle: '今天的任务都完成了',
    allDoneNote: '明天 4:00 会有新的三个任务',
    viewHistory: '看看今天的记录',
  },

  // 06a Quest detail
  questDetail: {
    title: '任务详情',
    howTo: '具体怎么做',
    doneWhen: '怎样算完成',
    checkIn: '我做到了，去打卡',
  },

  // Check-in
  checkIn: {
    title: '打卡',
    feeling: '感觉怎么样？（必选）',
    reactions: { liked: '喜欢', okay: '还行', disliked: '不喜欢' },
    note: '想多说一点吗？（选填）',
    notePlaceholder: '做的时候，有什么让你意外的吗？',
    noteUse: '写下的话会用来生成徽章和每周章节',
    save: '保存打卡',
  },

  // 10-12, 21 Check-in result
  // This week's progress toward the weekly chapter (FR-3.5)
  weekProgress: {
    count: (count: number) => `本周已打卡 ${count} 次`,
    toUnlock: (left: number) => `再打卡 ${left} 次，解锁本周章节`,
    unlocked: '本周章节已解锁，下周一送到',
  },

  checkInResult: {
    title: '打卡完成！',
    saved: (pole: string) => `打卡已保存 · ${pole}`,
    writing: '正在写…', // While the AI quote and response are on their way
    done: '完成',
  },

  // Book tab. Weekly chapters come later; for now it opens History.
  book: {
    thisWeek: (range: string) => `本周 · ${range}`,
    // e.g. "12月7日 – 13日", or "11月30日 – 12月6日" across months
    weekRange: (startMonth: number, startDay: number, endMonth: number, endDay: number) =>
      startMonth === endMonth
        ? `${startMonth}月${startDay}日 – ${endDay}日`
        : `${startMonth}月${startDay}日 – ${endMonth}月${endDay}日`,
    chapters: '每周章节',
    noChapters: '一周打卡满 3 次，下周一就会收到这一周的章节。',
    checkInCount: (count: number) => `${count} 次打卡`,
    locked: '未解锁',
    lockedNote: '少于 3 次打卡',
    writing: '正在写这一章…',
    unread: '有新章节',
    momentHeading: '值得留下的瞬间',
    linkHeading: '和之前的你',
    ideasHeading: '下周可以试试',
    ideasNote: '这些只是灵感，不会改变任务安排。',
    quizHeading: '这一周的测验结果',
    badgeHeading: '这一章的徽章',
    syncedLater: (count: number) => `后来同步的打卡（${count}）`,
    collapse: '收起这一章',
    expand: '展开这一章',
    allCheckIns: '所有打卡',
  },

  // History, opened from the Book tab
  history: {
    title: '历史记录',
    date: (month: number, day: number) => `${month}月${day}日`,
    note: (note: string) => `“${note}”`,
    emptyTitle: '还没有打卡记录',
    emptyNote: '完成一个任务后，记录会出现在这里',
    goToday: '去做今日任务',
    yourCheckIn: '你的打卡',
  },

  // 18, 19 Sign in and sign up (FR-9.1)
  auth: {
    title: '登录保存进度',
    signInIntro: '用邮箱登录，换手机也不会丢进度',
    signUpIntro: '注册一个账号，换手机也不会丢进度',
    tabs: { signIn: '登录', signUp: '注册' },
    email: '邮箱',
    emailPlaceholder: 'name@example.com',
    password: '密码',
    newPassword: '设置密码',
    passwordPlaceholder: '至少 8 位',
    confirmPassword: '再输一次密码',
    confirmPlaceholder: '和上面保持一致',
    signIn: '登录',
    signUp: '注册并保存进度',
    sending: '请稍候……',
    skip: '暂时不登录，继续使用',
    errors: {
      invalidEmail: '请输入正确的邮箱',
      shortPassword: '密码至少 8 位',
      mismatch: '两次输入的密码不一样',
      emailTaken: '这个邮箱已经注册过了',
      wrongCredentials: '邮箱或密码不对',
      network: '网络连接失败，请稍后再试',
      unknown: '出了点问题，请稍后再试',
    },
  },

  // 13 Character tab
  // Edit the Profile look: covers and avatars from presets (FR-5.1)
  editLook: {
    title: '编辑形象',
    cover: '背景',
    avatar: '头像',
    coverOption: (n: number) => `背景 ${n}`,
    avatarOption: (n: number) => `头像 ${n}`,
    presetNote: '只能从预设里选，不支持上传图片',
    save: '保存',
  },

  // Profile tab: the shared header and its two pages (FR-5.1)
  profile: {
    showcase: '展示位',
    emptySlot: '空位',
    pages: { me: '我', badges: '徽章' },
    badgesEmpty: '一周打卡满 3 次，下周一会收到这一章的徽章',
    badgeCount: (count: number) => `徽章 ${count} 枚`,
  },

  // A badge's details and the showcase (FR-6.3, FR-5.2)
  badge: {
    title: '徽章详情',
    inProgress: '生成中，联网后会补上',
    showcase: '放进展示位',
    moveLeft: '往前移',
    moveRight: '往后移',
    remove: '移出展示位',
  },

  characterTab: {
    checkInCount: (count: number) => `累计打卡 ${count} 次`,
    // e.g. "15 题简版 · 11月2日": the current result's quiz form and date
    quizResult: (form: string, date: string) => `${form} · ${date}`,
    completedOn: (date: string) => `最近完成于 ${date}`,
    percentNote: '两边没有好坏，结果只在重新测验后更新。',
    retake: '重新测验',
  },

  // Settings, opened from the gear on the Profile cover
  settings: {
    title: '设置',
    open: '打开设置',
    play: '玩法',
    questStyle: '任务风格',
    focus: '关注属性',
    focusValue: (attributeNames: string[]) => attributeNames.join('、'),
    playNote: '修改后从第二天 4:00 刷新开始生效',
    account: '账号',
    signInSync: '登录与同步',
    guest: '游客模式',
    general: '通用',
    language: '语言',
    languageNote: '切换语言不会重新生成已经生成的徽章和章节',
    signOut: '退出登录',
  },
};

// The shape every language must match.
export type Text = typeof ZH;
