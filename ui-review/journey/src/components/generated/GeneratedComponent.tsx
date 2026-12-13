import { chooseQuote, previewReflection, type Quote } from './feedback';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, CloudOff, Coffee, Feather, Heart, History, House, Leaf, Minus, Plus, RotateCcw, Settings, Smile, Sparkles, Sprout, User, Wifi } from 'lucide-react';
import { Button, Category, Cover, Keepsake, Modal, PersonalityBar, categories } from './Kit';
type Tab = 'today' | 'profile' | 'book';
type Scenario = 'normal' | 'empty' | 'waiting' | 'offline' | 'error' | 'long';
type Badge = {
  id: number;
  kind: number;
  name: string;
  en: string;
  category: number;
  note?: string;
};
const initialBadges: Badge[] = [{
  id: 0,
  kind: 0,
  name: '一条新的小路',
  en: 'A different path',
  category: 0
}, {
  id: 1,
  kind: 1,
  name: '留一点空白',
  en: 'Room to breathe',
  category: 4
}, {
  id: 2,
  kind: 2,
  name: '一杯慢下来的茶',
  en: 'A slower cup',
  category: 4
}, {
  id: 3,
  kind: 1,
  name: '认真听见你',
  en: 'Time to listen',
  category: 3
}, {
  id: 4,
  kind: 0,
  name: '从第一步开始',
  en: 'The first step',
  category: 1
}, {
  id: 5,
  kind: 2,
  name: '久违的招呼',
  en: 'Hello again',
  category: 2
}];
const quests = [{
  title: '走一条没走过的小路',
  en: 'Take a slightly different route',
  description: '留意一个平时没有发现的细节。',
  descriptionEn: 'Notice one small detail you have not seen before.',
  category: 0,
  time: 10
}, {
  title: '给一位老朋友发条消息',
  en: 'Send a message to an old friend',
  description: '不用准备很多话，一句近况就很好。',
  descriptionEn: 'A short hello or a small update is enough.',
  category: 2,
  time: 5
}, {
  title: '留十分钟，安静喝一杯茶',
  en: 'Take ten quiet minutes with a cup of tea',
  description: '把手机放在一边，享受这一小段空闲。',
  descriptionEn: 'Put your phone aside and enjoy a short break.',
  category: 4,
  time: 10
}];
const chapters = [{
  zh: '熟悉的日子里，留一点新鲜。',
  en: 'A little newness in familiar days.',
  body: '这一周，你尝试换了一条路，也给一位老朋友发了消息。有些改变很小，小到只需要为它留十分钟。',
  bodyEn: 'This week, you took a different route and sent a message to an old friend. Some changes were small enough to fit into ten minutes.'
}, {
  zh: '一个值得记住的片段',
  en: 'A moment worth keeping',
  body: '周三回家时，你拐进了平时略过的小巷。在打卡里，你记下了窗台上的一排植物。走得慢一点，熟悉的街区也露出了另一面。',
  bodyEn: 'On Wednesday, you turned into a lane you usually pass by. You wrote about a row of plants on a windowsill. At a slower pace, a familiar neighborhood felt different.'
}, {
  zh: '与之前经历的联系',
  en: 'A connection to earlier days',
  body: '上一周，你也留过一段不看手机的喝茶时间。这两次经历里，你都提到了“慢下来”。它们可以只是两段舒服的片刻，不需要马上变成一个目标。',
  bodyEn: 'Last week, you also made time for tea without your phone. In both notes you mentioned slowing down. They can remain two pleasant moments, without becoming another goal.'
}, {
  zh: '下周的灵感',
  en: 'Ideas for next week',
  body: '如果你愿意，可以再为自己留一段没有安排的小空隙。也可以沿着那条路走一走，看看窗台上的植物有没有变化。',
  bodyEn: 'If you feel like it, leave another small gap in your schedule. Or revisit that lane and see whether the plants on the windowsill have changed.'
}];
type Model = {
  done: number[];
  setDone: (v: number[]) => void;
  badges: Badge[];
  setBadges: (v: Badge[]) => void;
  slots: (number | null)[];
  setSlots: (v: (number | null)[]) => void;
  read: boolean;
  setRead: (v: boolean) => void;
  name: string;
  setName: (v: string) => void;
  ready: boolean;
  setReady: (v: boolean) => void;
  week: number;
};
function Phone({
  initial,
  en,
  scenario,
  reduced,
  model
}: {
  initial: Tab;
  en: boolean;
  scenario: Scenario;
  reduced: boolean;
  model: Model;
}) {
  const t = (zh: string, english: string) => en ? english : zh;
  const [tab, setTab] = useState<Tab>(initial);
  const [page, setPage] = useState('home');
  const [profileTab, setProfileTab] = useState('me');
  const [filter, setFilter] = useState(-1);
  const [quest, setQuest] = useState(0);
  const [swapped, setSwapped] = useState(false);
  const [swappedIndex, setSwappedIndex] = useState<number | null>(null);
  const [reaction, setReaction] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saveError, setSaveError] = useState(false);
  const [selected, setSelected] = useState<Badge | null>(null);
  const [place, setPlace] = useState(false);
  const [notice, setNotice] = useState('');
  const [chapterPage, setChapterPage] = useState(0);
  const [all, setAll] = useState(false);
  const [response, setResponse] = useState('');
  const [drawnQuotes, setDrawnQuotes] = useState<Record<number, Quote>>({});
  const [nickname, setNickname] = useState(model.name);
  const [cover, setCover] = useState(0);
  const [showcaseEdit, setShowcaseEdit] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const empty = scenario === 'empty';
  const fullReply = previewReflection(note, reaction, quests[quest].category, en);
  const quote = drawnQuotes[quest];
  useEffect(() => {
    body.current?.scrollTo({
      top: 0
    });
  }, [page, tab, chapterPage]);
  useEffect(() => {
    if (page !== 'result') return;
    let i = 0;
    setResponse('');
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setResponse(fullReply);
      return;
    }
    const timer = setInterval(() => {
      i += 2;
      setResponse(fullReply.slice(0, i));
      if (i >= fullReply.length) clearInterval(timer);
    }, 35);
    return () => clearInterval(timer);
  }, [page, fullReply, reduced]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  function navigate(next: Tab) {
    setTab(next);
    setPage('home');
    setSelected(null);
  }
  function save(force = false) {
    if (scenario === 'error' && !force) {
      setSaveError(true);
      return;
    }
    setSaveError(false);
    if (!drawnQuotes[quest]) setDrawnQuotes({...drawnQuotes, [quest]: chooseQuote(quests[quest].category, reaction)});
    if (!model.done.includes(quest)) {
      model.setDone([...model.done, quest]);
      model.setBadges([...model.badges, {
        id: 100 + quest,
        kind: quest % 3,
        name: quest === 0 ? '一条新的小路' : quests[quest].title,
        en: quest === 0 ? 'A different path' : quests[quest].en,
        category: quests[quest].category,
        note: note.trim()
      }]);
    }
    setPage('result');
  }
  const currentQuest = quests[quest];
  const title = (q: typeof quests[number], index: number) => scenario === 'long' && index === 0 ? t('走进平时经过却从未停留的小街，找一个值得记住的细节', 'Take a quiet detour through a familiar neighborhood and notice one detail worth remembering') : index === swappedIndex ? t(['记下一件今天发现的新事物', '写下一个想问朋友的问题', '留十分钟，听听窗外的声音'][index], ['Write down a new thing you noticed', 'Write down something to ask a friend', 'Listen to the world outside for ten minutes'][index]) : t(q.title, q.en);
  function header(label: string, back = () => setPage('home')) {
    return <div className="back-header"><button className="icon-button" aria-label={t('返回', 'Back')} onClick={back}><ArrowLeft size={20} /></button><h2>{label}</h2></div>;
  }
  function badgeButton(b: Badge) {
    return <button key={b.id} onClick={() => {
      setSelected(b);
      setPlace(false);
    }} aria-label={t('查看徽章：', 'View badge: ') + t(b.name, b.en)}><>{b.id >= 100 && !model.ready ? <div className="badge-placeholder" style={{
          width: 76,
          height: 76
        }}><Sparkles size={24} /></div> : <Keepsake kind={b.kind} label={t(b.name, b.en)} />}</><span>{b.id >= 100 && !model.ready ? t('制作中', 'In progress') : t(b.name, b.en)}</span></button>;
  }
  const dataCount = empty ? model.done.length : 12 + Math.max(0, model.done.length - 1);
  return <section className="phone-column" aria-label={`${initial} prototype`}><div className="phone-caption"><h2>{initial === 'today' ? 'Today' : initial === 'profile' ? 'Profile' : 'Book'}</h2><span>{initial === 'today' ? t('日常与回应', 'Daily moments') : initial === 'profile' ? t('人格与收藏', 'Identity & keepsakes') : t('一周一章', 'A chapter each week')}</span></div>
  <div className="phone"><div className="phone-topline"><span>9:41</span><span>Me Online</span><Wifi size={12} /></div><div ref={body} className="phone-body">
    {page === 'home' && tab === 'today' && <div className="phone-pad today-home"><div className="page-heading"><h2>{t('今天，试一点新鲜。', 'A little newness today.')}</h2></div>
      {scenario === 'offline' && <div className="status-message" style={{
            marginBottom: 16
          }}><CloudOff size={16} />{t('离线中，今天的任务仍可打卡。', 'Offline. You can still check in today.')}</div>}
      <div className="today-task-list">{quests.map((q, i) => <article className={`task-card ${model.done.includes(i) ? 'done' : ''}`} key={i}><button className="task-link" onClick={() => {
                setQuest(i);
                setPage('detail');
              }}><div className="task-meta"><Category index={q.category} en={en} /><span className="time">{q.time} {t('分钟', 'min')}</span></div><h3>{title(q, i)}</h3><p className="task-description">{t(q.description, q.descriptionEn)}</p></button><div className="task-actions">{model.done.includes(i) ? <span className="done-mark"><Check size={16} />{t('已完成', 'Completed')}</span> : <><span className="pill">{i === 1 ? t('挑战', 'Stretch') : t('舒适区', 'Comfort')}</span><Button variant={i === 0 ? 'primary' : 'secondary'} onClick={() => {
                    setQuest(i);
                    setReaction(null);
                    setNote('');
                    setSaveError(false);
                    setPage('checkin');
                  }}>{t('我做到了', 'I did it')}<Check size={14} /></Button></>}</div></article>)}</div>
    </div>}
    {page === 'home' && tab === 'profile' && <><div className="profile-cover" style={cover === 1 ? {
            filter: 'hue-rotate(28deg)'
          } : undefined}><Cover /><div className="cover-buttons"><button className="icon-button" aria-label={t('编辑外观', 'Edit appearance')} onClick={() => {
                setNickname(model.name);
                setPage('appearance');
              }}><Feather size={18} /></button><button className="icon-button" aria-label={t('设置', 'Settings')} onClick={() => setPage('settings')}><Settings size={18} /></button></div></div><div className="profile-identity"><div className="avatar-art"><Sprout size={36} color="#74836A" strokeWidth={1.3} /></div><div className="identity-title"><h2>{model.name}</h2><span className="pill">{t('生活档案', 'Life archive')}</span></div><p className="profile-subtitle">{dataCount} {t('次记录', 'moments')} · {model.badges.length} {t('件收藏', 'keepsakes')}</p></div>
      <div className="showcase"><div className="showcase-heading"><span>{t('我的展示板', 'My showcase')}</span><button className="icon-button" style={{
                width: 30,
                minWidth: 30,
                height: 30
              }} aria-label={t('整理展示板', 'Arrange showcase')} onClick={() => setShowcaseEdit(true)}><Feather size={14} /></button></div><div className="showcase-slots">{model.slots.map((id, i) => {
                const b = model.badges.find(x => x.id === id);
                return <button key={i} className="showcase-slot" aria-label={b ? t('查看展示徽章：', 'View displayed badge: ') + t(b.name, b.en) : t('选择展示徽章', 'Choose a badge')} onClick={() => b ? setSelected(b) : setProfileTab('badges')}>{b ? <><Keepsake kind={b.kind} label={t(b.name, b.en)} /><span>{t(b.name, b.en)}</span></> : <><span className="slot-empty"><Plus size={20} /></span><span>{t('添加徽章', 'Add a badge')}</span></>}</button>;
              })}</div></div>
      <div className="profile-content"><div className="segment">{[['me', t('人格档案', 'Me')], ['badges', t('徽章收藏', 'Badges')]].map(([value, label]) => <button key={value} aria-pressed={profileTab === value} onClick={() => setProfileTab(value)}>{label}</button>)}</div>{profileTab === 'me' ? <><div className="profile-section-title"><h3>{t('大五人格', 'Big Five')}</h3></div><p className="caption" style={{
                marginBottom: 12
              }}>{t('最近完成于 12 月 6 日', 'Last completed December 6')}</p><div className="attribute-summary">{categories.map((c, i) => <PersonalityBar key={c.zh} index={i} en={en} />)}</div><p className="caption" style={{
                marginTop: 12
              }}>{t('两边没有好坏，结果只在重新测验后更新。', 'Neither side is better. Results change only after a new quiz.')}</p><Button variant="quiet" className="full" onClick={() => setPage('retake')}>{t('重新了解自己', 'Take another quiz')}<ArrowRight size={16} /></Button></> : <><div className="filter-row">{[-1, 0, 4].map(i => <button className="option" key={i} aria-pressed={filter === i} onClick={() => setFilter(i)}>{i === -1 ? t('全部', 'All') : t(categories[i].zh, categories[i].en)}</button>)}</div>{model.badges.length ? <div className="badge-grid">{model.badges.filter(b => filter < 0 || b.category === filter).map(badgeButton)}</div> : <div className="empty-state"><Keepsake kind={1} size={76} /><h3>{t('第一件收藏，从一次尝试开始', 'A keepsake starts with a small experience')}</h3><p>{t('完成任务并记录感受，纪念就会慢慢来到这里。', 'Complete a task and record how it felt.')}</p><Button variant="secondary" onClick={() => navigate('today')}>{t('看看今天的任务', 'Explore today’s tasks')}</Button></div>}{!model.ready && model.badges.length > 0 && <div className="status-message" style={{
                marginTop: 12
              }}><Sparkles size={16} />{t('还有一件纪念正在制作', 'One more keepsake is in progress')}</div>}</>}</div></>}
    {page === 'home' && tab === 'book' && <div className="phone-pad"><p className="date-line">{t('你的日常，慢慢成书', 'Your days, becoming a book')}</p><div className="page-heading"><h2>{t('我的打卡书', 'My Book')}</h2><BookOpen color="#927BA9" size={26} /></div><div className="book-progress"><div className="book-progress-head"><span>{t('本周的故事', 'This week')}</span><span>{model.week} {t('次打卡', 'check-ins')}</span></div><div className="week-marks">{[0, 1, 2].map(i => <span key={i} className={model.week > i ? 'on' : ''} />)}</div><p className="caption">{model.week >= 3 ? t('本周章节已解锁，下周一见。', 'This week’s chapter is unlocked. See you Monday.') : t(`再打卡 ${3 - model.week} 次，解锁本周章节。`, `${3 - model.week} more check-ins to unlock this week’s chapter.`)}</p></div>
      {empty ? <div className="empty-state"><BookOpen size={36} /><h3>{t('故事，从这里开始', 'Your story begins here')}</h3><p>{t('一周至少 3 次打卡，就会在下周一生成一章。次数不足的周不会生成章节。', 'At least three check-ins in a week create a chapter the following Monday.')}</p><Button variant="secondary" onClick={() => navigate('today')}>{t('去记录一次尝试', 'Record an experience')}</Button></div> : scenario === 'waiting' ? <div className="empty-state"><Feather size={34} /><h3>{t('上一周的故事正在写作', 'Last week’s story is being written')}</h3><p>{t('6 次经历已经收好。章节就绪后会出现在这里。', 'Six experiences are saved. Your chapter will appear here when ready.')}</p></div> : <><button className="chapter-cover" onClick={() => {
              setChapterPage(0);
              setAll(false);
              setPage('chapter');
              model.setRead(true);
            }}><div className="button-row" style={{
                justifyContent: 'space-between'
              }}><span className="cover-date">11.30 — 12.06</span>{!model.read && <span className="pill">{t('未读', 'Unread')}</span>}</div><h3>{t('熟悉的日子里，留一点新鲜。', 'A little newness in familiar days.')}</h3><Keepsake kind={1} size={92} /><div className="chapter-footer"><span>{t('第二章 · 6 次经历', 'Chapter 2 · 6 moments')}</span><ArrowRight size={19} /></div></button><div className="chapter-list"><div className="chapter-list-item"><span className="chapter-index">01</span><div><h3>{t('第一次，留意自己的节奏', 'Noticing your own rhythm')}</h3><p>11.23 — 11.29 · {t('已读', 'Read')}</p></div></div><div className="chapter-list-item"><span className="chapter-index">—</span><div><h3>{t('这一周，留白也没关系', 'A quiet week is okay too')}</h3><p>11.16 — 11.22 · 2 {t('次打卡，未生成章节', 'check-ins, no chapter')}</p></div></div></div></>}
      <Button variant="quiet" className="full" style={{
            marginTop: 20
          }} onClick={() => setPage('history')}><History size={16} />{t('查看所有打卡', 'View all check-ins')}<ChevronRight size={16} /></Button>
    </div>}
    {page === 'detail' && <>{header(t('任务详情', 'Task details'))}<div className="phone-pad"><Category index={currentQuest.category} en={en} /><h2 style={{
              fontSize: 25,
              margin: '14px 0'
            }}>{title(currentQuest, quest)}</h2><p className="intro-text">{t(currentQuest.description, currentQuest.descriptionEn)}</p><div className="note-card"><p className="caption">{t('怎样算完成', 'When it counts')}</p><p>{t('完成一次小小的尝试，再回来记录你的感受。喜欢、不喜欢，或没有特别的感觉，都可以。', 'Try the activity once, then come back to record how it felt. Any reaction is welcome.')}</p></div><p className="caption" style={{
              marginBottom: 22
            }}>{t('预计', 'About')} {currentQuest.time} {t('分钟', 'minutes')}</p><Button className="full" disabled={model.done.includes(quest)} onClick={() => {
              setReaction(null);
              setNote('');
              setPage('checkin');
            }}>{model.done.includes(quest) ? t('已完成', 'Completed') : t('我做到了', 'I did it')}</Button><Button variant="quiet" className="full" disabled={swapped || model.done.includes(quest)} onClick={() => {
              setSwapped(true);
              setSwappedIndex(quest);
              setNotice(t('已替换今天的一项任务 · 示例', 'One task swapped · demo'));
            }}><RotateCcw size={16} />{t('换一个任务', 'Swap this task')}</Button></div></>}
    {page === 'checkin' && <>{header(t('记录这次尝试', 'Record this experience'), () => setPage('detail'))}<div className="phone-pad"><Category index={currentQuest.category} en={en} /><h2 style={{
              fontSize: 22,
              marginTop: 14
            }}>{title(currentQuest, quest)}</h2><h3 className="checkin-question">{t('做完之后，感觉怎么样？', 'How did it feel?')}</h3><div className="reaction-group">{[Smile, Minus, Heart].map((Icon, i) => <button key={i} aria-pressed={reaction === i} onClick={() => setReaction(i)}><Icon size={24} strokeWidth={1.5} />{[t('喜欢', 'Liked it'), t('一般', 'Okay'), t('不喜欢', 'Not for me')][i]}</button>)}</div><label htmlFor={`${initial}-note`} className="field-label">{t('留下一句话', 'Leave a note')} <span className="caption">{t('（选填）', '(optional)')}</span></label><textarea id={`${initial}-note`} className="review-input" rows={4} maxLength={200} value={note} onChange={e => setNote(e.target.value)} placeholder={t('比如，路上看到了一排很可爱的植物。', 'Perhaps something small caught your attention.')} /><p className="field-hint" style={{
              textAlign: 'right'
            }}>{note.length} / 200</p>{saveError && <div className="status-message error" style={{
              margin: '12px 0'
            }}><CircleAlert size={17} />{t('未保存成功，文字还在，可以重试。', 'Not saved yet. Your note is still here; try again.')}</div>}<Button className="full" style={{
              marginTop: 22
            }} disabled={reaction === null} onClick={() => save(saveError)}>{saveError ? t('重试保存', 'Retry save') : t('保存这次经历', 'Save this moment')}</Button></div></>}
    {page === 'result' && <>{header(t('这次尝试，已收好', 'Your moment is saved'))}<div className="phone-pad"><div className="status-message success"><Check size={17} />{scenario === 'offline' ? t('已保存在此设备，联网后同步。', 'Saved on this device. Will sync when online.') : t('打卡已保存', 'Check-in saved')}</div><section className="quote-sheet" aria-label={t('送给这次尝试的一句话', 'A thought for this experience')}><blockquote>{quote ? t(quote.zh, quote.en) : ''}</blockquote>{scenario === 'offline' ? <p className="resonance-wait">{t('你的记录已保存，联网后再为你写一句回应。', 'Your note is saved. A response will follow when you are online.')}</p> : <><p className="resonance" aria-hidden="true">{response || t('正在读你的记录…', 'Reading your note…')}</p><span className="sr-only" role="status">{response === fullReply ? fullReply : t('正在为你写一句回应', 'Writing a response for you')}</span></>}</section><div className="reward-stage">{model.ready && scenario !== 'offline' ? <><Keepsake kind={quest % 3} size={124} className="reveal-art" /><h3>{t('一件属于你的纪念', 'A keepsake for you')}</h3></> : <><div className="badge-placeholder"><Sparkles size={30} /></div><span className="caption">{t('纪念正在制作，可以稍后回来', 'Your keepsake is being made. Come back later.')}</span></>}</div><Button className="full" onClick={() => {
              navigate('profile');
              setProfileTab('badges');
            }}>{t('去我的收藏', 'Go to my collection')}</Button><Button variant="quiet" className="full" onClick={() => navigate('today')}>{t('回到今天', 'Back to Today')}</Button></div></>}
    {page === 'chapter' && <>{header(t('第二章', 'Chapter two'), () => {
            setPage('home');
            setTab('book');
          })}<div className="phone-pad"><p className="page-count">11.30 — 12.06 · {all ? t('完整阅读', 'Read all') : `${chapterPage + 1} / 4`}</p>{chapters.map((c, i) => (all || i === chapterPage) && <article className="reading-page page-reveal" key={i} style={all ? {
              minHeight: 0,
              marginBottom: 28
            } : undefined}><div className="reading-kicker"><Feather size={14} />{i === 0 ? t('这一周的故事', 'This week’s story') : t('我的打卡书', 'My Book')}</div><h2>{t(c.zh, c.en)}</h2>{i === 0 && <Keepsake kind={1} size={126} />}<p>{t(c.body, c.bodyEn)}</p>{scenario === 'long' && <p>{t(c.body, c.bodyEn)}</p>}{i === 3 && <p className="caption">{t('这些只是灵感，不会改变任务安排。', 'These are ideas only; they do not change your tasks.')}</p>}</article>)}{!all && <><div className="reading-controls"><Button variant="secondary" disabled={chapterPage === 0} onClick={() => setChapterPage(i => i - 1)}><ArrowLeft size={16} />{t('上一页', 'Previous')}</Button><Button onClick={() => chapterPage < 3 ? setChapterPage(i => i + 1) : setAll(true)}>{chapterPage < 3 ? t('下一页', 'Next') : t('读完了', 'Finished')}<ArrowRight size={16} /></Button></div><Button variant="quiet" className="full" onClick={() => setAll(true)}>{t('直接阅读全部', 'Read the whole chapter')}</Button></>}{all && <><div className="note-card"><h3>{t('这一周的人格快照', 'Quiz snapshot')}</h3><p className="caption">15 {t('题 · 12 月 6 日', 'items · December 6')}</p>{categories.map((c, i) => <PersonalityBar key={c.zh} index={i} en={en} />)}</div><Button variant="secondary" className="full" onClick={() => setPage('history')}>{t('查看故事里的经历', 'See the experiences behind this chapter')}</Button><Button variant="quiet" className="full" onClick={() => setPage('home')}>{t('回到打卡书', 'Back to Book')}</Button></>}</div></>}
    {page === 'history' && <>{header(t('打卡记录', 'Check-in history'))}<div className="phone-pad">{empty && !model.done.length ? <div className="empty-state"><h3>{t('还没有记录', 'No check-ins yet')}</h3><Button variant="secondary" onClick={() => navigate('today')}>{t('去看看任务', 'Explore today’s tasks')}</Button></div> : quests.map((q, i) => <div className="history-entry" key={i}><Category index={q.category} en={en} /><h3>{t(q.title, q.en)}</h3><p>12.{String(6 - i).padStart(2, '0')} · {t('喜欢', 'Liked it')}</p><p style={{
                marginTop: 8
              }}>{t('慢下来之后，看到了平时忽略的小细节。', 'Slowing down helped me notice a small detail.')}</p></div>)}</div></>}
    {page === 'settings' && <>{header(t('设置', 'Settings'))}<div className="phone-pad"><h3>{t('你的使用方式', 'Make it yours')}</h3>{[t('任务偏好：舒适区', 'Quest style: Comfort'), t('界面语言', 'Interface language'), t('账户与同步', 'Account & sync')].map(label => <Button key={label} variant="secondary" className="full" style={{
              marginTop: 14,
              justifyContent: 'space-between'
            }} onClick={() => setNotice(t('此页沿用现有功能，完整改写在设计通过后进行。', 'This existing flow will be restyled after design approval.'))}>{label}<ChevronRight size={17} /></Button>)}<p className="caption" style={{
              marginTop: 20
            }}>{t('本稿可以从顶部切换中英文。', 'Use the toolbar above to switch languages in this prototype.')}</p></div></>}
    {page === 'retake' && <>{header(t('重新了解自己', 'Take another quiz'))}<div className="phone-pad"><p className="intro-text">{t('最近完成于 12 月 6 日。完成新测验前，当前结果会保留。', 'Last completed December 6. Your current result stays until you finish a new quiz.')}</p>{[15, 60].map(n => <Button variant="secondary" className="full" style={{
              marginBottom: 14
            }} key={n} onClick={() => setNotice(t('测验流程沿用 Tara 当前版本，本稿只展示入口。', 'The quiz uses Tara’s existing flow; this prototype shows the entry.'))}>{n} {t('题测验', 'item quiz')}<ChevronRight size={18} /></Button>)}</div></>}
    {page === 'appearance' && <>{header(t('编辑外观', 'Edit appearance'))}<div className="phone-pad"><label className="field-label" htmlFor={`${initial}-name`}>{t('称呼', 'Display name')}</label><input className="review-input" id={`${initial}-name`} value={nickname} maxLength={30} onChange={e => setNickname(e.target.value)} /><h3 style={{
              margin: '24px 0 12px'
            }}>{t('背景板', 'Cover')}</h3><div className="options">{[0, 1].map(i => <button className="option" key={i} aria-pressed={cover === i} onClick={() => setCover(i)}>{i === 0 ? t('晨间山丘', 'Morning hills') : t('薄雾花园', 'Misty garden')}</button>)}</div><div style={{
              borderRadius: 16,
              overflow: 'hidden',
              margin: '18px 0',
              filter: cover === 1 ? 'hue-rotate(28deg)' : 'none'
            }}><Cover compact /></div><Button className="full" disabled={!nickname.trim()} onClick={() => {
              model.setName(nickname.trim());
              setPage('home');
              setNotice(t('外观已更新 · 仅本原型', 'Appearance updated · prototype only'));
            }}>{t('保存外观', 'Save appearance')}</Button></div></>}
  </div><nav className="nav-bar" aria-label={t('主要页面', 'Main pages')}>{(['today', 'book', 'profile'] as Tab[]).map(item => {
          const Icon = item === 'today' ? House : item === 'book' ? BookOpen : User;
          return <button key={item} aria-current={tab === item ? 'page' : undefined} onClick={() => navigate(item)}><Icon size={20} strokeWidth={1.6} /><span>{item === 'today' ? t('今天', 'Today') : item === 'book' ? t('打卡书', 'Book') : t('我的', 'Profile')}</span></button>;
        })}</nav>{notice && <div role="status" style={{
        position: 'absolute',
        bottom: 78,
        left: 14,
        right: 14,
        background: '#3D3349',
        color: '#fff',
        padding: 12,
        borderRadius: 12,
        fontSize: 13,
        zIndex: 5
      }}>{notice}</div>}</div>
  {selected && <Modal title={place ? t('选一个展示位', 'Choose a showcase slot') : t(selected.name, selected.en)} onClose={() => {
      setSelected(null);
      setPlace(false);
    }}><div className="dialog-art"><Keepsake kind={selected.kind} size={128} label={t(selected.name, selected.en)} /></div>{place ? <><p className="caption">{t('每个徽章只放一次。选中已占用的位置会替换原徽章。', 'A badge appears once. Choosing an occupied slot replaces its badge.')}</p><div className="slot-choice">{model.slots.map((id, i) => <button key={i} onClick={() => {
            const slots = model.slots.map(x => x === selected.id ? null : x);
            slots[i] = selected.id;
            model.setSlots(slots);
            setSelected(null);
            setPlace(false);
            setNotice(t('已放到展示板', 'Added to your showcase'));
          }}>{id === null ? <Plus size={28} /> : <Keepsake kind={model.badges.find(b => b.id === id)?.kind ?? 0} size={50} />}<span>{t('展示位', 'Slot')} {i + 1}</span></button>)}</div></> : <><Category index={selected.category} en={en} /><p style={{
          marginTop: 12
        }}>{t('为一次不同于往常的选择，留下一个小小的纪念。', 'A small keepsake for choosing something a little different.')}</p><div className="note-card"><p className="caption">{t('来自 12 月 6 日的打卡', 'From your December 6 check-in')}</p><p>{selected.note || (selected.kind === 0 ? t('“走进了一条小巷，发现窗台上种了很多植物。”', '“I noticed plants on a windowsill in a quiet lane.”') : selected.kind === 1 ? t('“慢一点的时候，终于有空听见自己的想法。”', '“Slowing down gave me room to hear my own thoughts.”') : t('“这一小段安静，让今天舒服了一点。”', '“A quiet moment made today feel a little easier.”'))}</p></div><Button className="full" onClick={() => setPlace(true)}>{t('放到展示板', 'Add to showcase')}</Button><Button variant="quiet" className="full" onClick={() => {
          setSelected(null);
          setTab('book');
          setPage('history');
        }}>{t('查看原始经历', 'See original experience')}</Button></>}</Modal>}
  {showcaseEdit && <Modal title={t('整理展示板', 'Arrange your showcase')} onClose={() => setShowcaseEdit(false)}><p className="caption">{t('选择移除，或将徽章向前移动。', 'Remove a badge or move it one slot earlier.')}</p>{model.slots.map((id, i) => <div className="button-row" key={i} style={{
        marginTop: 12
      }}><span style={{
          flex: 1,
          fontSize: 13
        }}>{t('展示位', 'Slot')} {i + 1}</span><Button variant="quiet" disabled={id === null || i === 0} onClick={() => {
          const next = [...model.slots];
          [next[i - 1], next[i]] = [next[i], next[i - 1]];
          model.setSlots(next);
        }}><ArrowLeft size={15} />{t('前移', 'Earlier')}</Button><Button variant="secondary" disabled={id === null} onClick={() => model.setSlots(model.slots.map((x, j) => j === i ? null : x))}>{t('移除', 'Remove')}</Button></div>)}<Button className="full" style={{
        marginTop: 20
      }} onClick={() => setShowcaseEdit(false)}>{t('完成', 'Done')}</Button></Modal>}
  </section>;
}
export const GeneratedComponent = () => {
  const [en, setEn] = useState(false);
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [reduced, setReduced] = useState(false);
  const [done, setDone] = useState<number[]>([2]);
  const [badges, setBadges] = useState(initialBadges);
  const [slots, setSlots] = useState<(number | null)[]>([0, 1, null]);
  const [read, setRead] = useState(false);
  const [name, setName] = useState('Clare');
  const [ready, setReady] = useState(true);
  const [version, setVersion] = useState(0);
  const [single, setSingle] = useState('all');
  function reset(next: Scenario = scenario) {
    setDone(next === 'empty' ? [] : [2]);
    setBadges(next === 'empty' ? [] : initialBadges);
    setSlots(next === 'empty' ? [null, null, null] : [0, 1, null]);
    setRead(false);
    setReady(next !== 'waiting' && next !== 'offline');
    setVersion(v => v + 1);
    setName('Clare');
  }
  const model: Model = {
    done,
    setDone,
    badges,
    setBadges,
    slots,
    setSlots,
    read,
    setRead,
    name,
    setName,
    ready,
    setReady,
    week: scenario === 'empty' ? done.length : 3 + Math.max(0, done.length - 1)
  };
  return <main className={`me-review ${reduced ? 'reduce-motion' : ''}`}><header className="review-head"><div><div className="brand-line"><Feather size={19} />Me Online / {en ? 'Life archive' : '生活档案'}</div><h1>{en ? 'A place for your everyday discoveries.' : '日常有了回声，也有了收藏。'}</h1><p>{en ? 'Try the task, keepsake and chapter flows. Changes stay in this prototype only.' : '从一次尝试，到一件收藏，再到一周的故事。点击页面里的按钮，走完这段旅程。'}</p></div><span className="review-status">{en ? 'Interactive review · 02' : '交互评审稿 · 02'}</span></header>
    <div className="review-toolbar"><label>{en ? 'Language' : '语言'}<select aria-label={en ? 'Language' : '语言'} value={en ? 'en' : 'zh'} onChange={e => setEn(e.target.value === 'en')}><option value="zh">中文</option><option value="en">English</option></select></label><label>{en ? 'Scenario' : '状态'}<select aria-label={en ? 'Scenario' : '状态'} value={scenario} onChange={e => {
          const next = e.target.value as Scenario;
          setScenario(next);
          reset(next);
        }}>{[['normal', '已有记录', 'With records'], ['empty', '第一次打开', 'First visit'], ['waiting', '生成中', 'Generating'], ['offline', '离线', 'Offline'], ['error', '保存失败', 'Save failed'], ['long', '长内容', 'Long content']].map(([value, zh, english]) => <option key={value} value={value}>{en ? english : zh}</option>)}</select></label><label>{en ? 'View' : '查看'}<select aria-label={en ? 'View' : '查看'} value={single} onChange={e => setSingle(e.target.value)}><option value="all">{en ? 'All three pages' : '三页对照'}</option><option value="today">Today</option><option value="profile">Profile</option><option value="book">Book</option></select></label><label className="toggle-control"><input type="checkbox" checked={ready} disabled={scenario === 'offline'} onChange={e => setReady(e.target.checked)} />{en ? 'Badge ready (demo)' : '徽章就绪（演示）'}</label><label className="toggle-control"><input type="checkbox" checked={reduced} onChange={e => setReduced(e.target.checked)} />{en ? 'Reduce motion' : '减少动态效果'}</label><Button variant="quiet" className="right" onClick={() => reset()}><RotateCcw size={15} />{en ? 'Reset' : '重置'}</Button></div>
    <div className="phone-grid" style={single !== 'all' ? {
      gridTemplateColumns: 'minmax(0,430px)',
      justifyContent: 'center'
    } : undefined}>{(['today', 'profile', 'book'] as Tab[]).filter(tab => single === 'all' || single === tab).map(tab => <Phone key={`${tab}-${version}`} initial={tab} en={en} scenario={scenario} reduced={reduced} model={model} />)}</div>
    <footer className="review-foot"><span>{en ? 'Try: check in → collect a badge → choose a showcase slot' : '建议体验：打卡 → 查看徽章 → 选择展示位；打开章节 → 翻页 → 阅读全部'}</span><span>{en ? 'Sample data · no account connection' : '示例数据 · 不连接真实账户'}</span></footer>
  </main>;
};