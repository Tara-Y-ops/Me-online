import { loadLanguage } from '../storage/language';

const zh = {
  collection: '你的经历，值得收藏', wallNote: '每一次尝试，都留下一件属于你的纪念。',
  all: '全部', creating: '制作中', writing: '正在写作', saved: '已保存', offline: '已保存，联网后同步',
  working: '这份纪念正在制作，你可以先去做别的。', replyPending: '你的经历已记录，回应正在路上。',
  showcase: '我的展示板', addShowcase: '放到展示板', chooseSlot: '选择一个展示位', remove: '移除',
  previous: '向前移动', close: '关闭', emptySlot: '空位', detail: '这枚徽章的故事',
  emptyBadges: '第一枚徽章，从一次小小的尝试开始。', goToday: '去看看今天的任务',
  week: '本周的故事', bookNote: '把日常的小事，留成可以翻阅的篇章。',
  chapterReady: '本周章节已解锁，下周一见。', notUnlocked: '本周未解锁',
  writingNote: '这一周的经历正在成为故事。', unread: '未读', read: '已读',
  moment: '一个值得记住的片段', connection: '与之前经历的联系', ideas: '下周的灵感',
  snapshot: '这一周的人格快照', noSnapshot: '这一周没有可用的测验记录',
  later: '补同步的经历', references: '故事里的经历', collapse: '收起章节',
  next: '下一页', previousPage: '上一页', skip: '直接阅读全部', finish: '读完了',
  counts: (n: number) => `${n} 次打卡`, remaining: (n: number) => `再打卡 ${n} 次，解锁本周章节`,
  slot: (n: number) => `展示位 ${n}`, pendingSync: '等待同步',
  unavailable: '联网后即可获得今天的任务', reconnect: '重试连接',
  preview: '组件预览 · 示例数据，不会保存到你的账户', retrySave: '保存未完成，请重试',
};
type Copy = typeof zh;
const en: Copy = {
  collection: 'Small experiences, worth keeping', wallNote: 'A keepsake for every little thing you tried.',
  all: 'All', creating: 'In progress', writing: 'Writing', saved: 'Saved', offline: 'Saved. Will sync when online',
  working: 'Your keepsake is taking shape. You can come back later.', replyPending: 'Your experience is saved. A response is on its way.',
  showcase: 'My showcase', addShowcase: 'Add to showcase', chooseSlot: 'Choose a showcase slot', remove: 'Remove',
  previous: 'Move earlier', close: 'Close', emptySlot: 'Empty slot', detail: 'The story behind this badge',
  emptyBadges: 'Your first keepsake starts with one small experience.', goToday: 'Explore today’s quests',
  week: 'This week’s story', bookNote: 'Everyday moments, collected into chapters you can revisit.',
  chapterReady: 'This week’s chapter is unlocked. It arrives next Monday.', notUnlocked: 'Not unlocked',
  writingNote: 'This week’s experiences are becoming a story.', unread: 'Unread', read: 'Read',
  moment: 'A moment worth keeping', connection: 'A connection to earlier weeks', ideas: 'Ideas for next week',
  snapshot: 'Your quiz result at the time', noSnapshot: 'No quiz result available for this week',
  later: 'Synced later', references: 'Experiences in this story', collapse: 'Collapse chapter',
  next: 'Next page', previousPage: 'Previous page', skip: 'Read all', finish: 'Finished reading',
  counts: n => `${n} check-ins`, remaining: n => `${n} more check-ins to unlock this week’s chapter`,
  slot: n => `Showcase slot ${n}`, pendingSync: 'Waiting to sync',
  unavailable: 'Connect to get today’s quests', reconnect: 'Try again',
  preview: 'Component preview · sample data, never saved to your account', retrySave: 'Could not save. Please try again',
};
export const v2 = (): Copy => loadLanguage() === 'en' ? en : zh;
