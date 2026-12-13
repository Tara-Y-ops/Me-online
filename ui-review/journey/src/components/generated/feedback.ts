// Review-only fixtures. Production will select from an editorial quote library
// and generate the one-sentence reflection from the saved note and reaction.
export type Quote = { id: string; zh: string; en: string };
const lines: [string, string][][] = [
  [['新鲜不一定在远方，也藏在多看一眼的日常。', 'Discovery can begin with a second look at an ordinary day.'], ['尝试的意义，也包括发现什么不适合自己。', 'An experiment can also reveal what does not suit you.']],
  [['把一件事做小一点，开始就近一点。', 'Make the task smaller, and the beginning comes closer.'], ['找到自己的节奏，也是前进的一部分。', 'Finding your own pace is part of moving forward.']],
  [['靠近可以很轻，一句问候就够。', 'Connection can start lightly, with a simple hello.'], ['关系需要靠近，也需要自在的距离。', 'Connection needs closeness and comfortable space.']],
  [['温柔可以给别人，也可以留一份给自己。', 'Kindness has room for others and for yourself.'], ['照顾彼此，不必忘记自己的边界。', 'Caring for each other can include keeping your own boundaries.']],
  [['留一点空白，让今天有地方呼吸。', 'Leave a little space for the day to breathe.'], ['休息不必立刻见效，也值得留在生活里。', 'Rest can belong in your life even when its effects take time.']],
];
export function chooseQuote(category: number, reaction: number | null, previous?: string): Quote {
  // A difficult experience gets a gentler line; otherwise draw among matching lines.
  const candidates = lines[category].map(([zh, en], i) => ({id: `${category}-${i}`, zh, en}));
  const suitable = reaction === 2 ? candidates.slice(1) : candidates.filter(q => q.id !== previous);
  return suitable[Math.floor(Math.random() * suitable.length)];
}
export function previewReflection(note: string, reaction: number | null, category: number, en: boolean): string {
  const clean = note.trim();
  const excerpt = clean.length > 42 ? clean.slice(0, 42) + '…' : clean.replace(/[。.!！?？]+$/, '');
  if (clean) {
    if (reaction === 2) return en ? `You wrote “${excerpt}”; there is room to leave this experience as it felt, without finding a bright side.` : `你写下「${excerpt}」，这份感受可以被如实留下，不必勉强找出积极的一面。`;
    if (reaction === 1) return en ? `You wrote “${excerpt}”; an ordinary moment can be worth keeping just as it is.` : `你写下「${excerpt}」，平常的感受也值得留下，不必每次尝试都有特别的收获。`;
    return en ? `You chose to keep “${excerpt}”; this detail gives today's experience a shape of its own.` : `你特意记下「${excerpt}」，这个细节让今天的这次尝试有了自己的样子。`;
  }
  if (reaction === 2) return en ? 'This attempt did not feel right for you, and you can leave it there for today.' : '这次尝试不太合你的心意，今天可以先到这里。';
  if (reaction === 1) return en ? 'You marked this experience as okay; it does not need to become anything more.' : '你觉得这次体验一般，也不需要替它赋予更多意义。';
  const defaults = [
    ['你喜欢这次新的尝试，希望这点新鲜能在今天多停留一会儿。', 'You enjoyed trying something new; may that small discovery stay with you today.'],
    ['你喜欢这次行动的感觉，可以把这个适合自己的节奏记下来。', 'You enjoyed this action; perhaps this pace is one to remember.'],
    ['你喜欢这次联系带来的感受，希望这份靠近让今天柔软一点。', 'You enjoyed this moment of connection; may it soften the day a little.'],
    ['你喜欢这次相处的感觉，这段小小的经历已经被留下。', 'You enjoyed this moment together, and it now has a place in your record.'],
    ['你喜欢这一小段停顿，希望这份从容能陪你走过今天。', 'You enjoyed this small pause; may that ease stay with you today.'],
  ];
  return defaults[category][en ? 1 : 0];
}
