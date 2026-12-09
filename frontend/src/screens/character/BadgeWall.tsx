import { useState } from 'react';
import { BadgeArt, BadgeTile, Dialog, EmptyState } from '../../components/CollectionUI';
import { ATTRIBUTE_IDS } from '../../game/attributes';
import { findQuest } from '../../game/quests';
import { placeBadge, type Collection, type Reward } from '../../game/rewards';
import type { CheckIn } from '../../game/types';
import { updateShowcase } from '../../remote/collection';
import { localize, TEXT } from '../../text';
import { v2 } from '../../text/v2';

export function BadgeWall({ rewards, checkIns, onOpen }: { rewards: Reward[]; checkIns: CheckIn[]; onOpen: (reward: Reward) => void }) {
  const [pole, setPole] = useState('all');
  const [reaction, setReaction] = useState('all');
  const filtered = rewards.filter(r => {
    const quest = findQuest(r.questId);
    const entry = checkIns.find(c => c.day === r.day && c.questId === r.questId);
    return (pole === 'all' || `${quest.attribute}:${quest.pole}` === pole) && (reaction === 'all' || entry?.reaction === reaction);
  });
  return <section className="badge-wall"><h2 className="section-heading">{v2().collection}</h2><p className="hint">{v2().wallNote}</p>
    <div className="badge-filters"><label>{v2().collection}<select value={pole} onChange={e => setPole(e.target.value)}><option value="all">{v2().all}</option>{ATTRIBUTE_IDS.flatMap(a => (['high', 'low'] as const).map(p => <option key={`${a}:${p}`} value={`${a}:${p}`}>{TEXT.attributePoles[a][p]}</option>))}</select></label>
      <label>{TEXT.checkIn.feeling}<select value={reaction} onChange={e => setReaction(e.target.value)}><option value="all">{v2().all}</option>{(['liked', 'okay', 'disliked'] as const).map(r => <option key={r} value={r}>{TEXT.checkIn.reactions[r]}</option>)}</select></label></div>
    <div className="badge-grid">{filtered.map(r => <BadgeTile key={r.id} reward={r} onClick={() => onOpen(r)} />)}</div>
    {!filtered.length && <EmptyState title={v2().emptyBadges} />}</section>;
}
export function BadgeDetail({ reward, checkIn, collection, onClose }: { reward: Reward; checkIn: CheckIn; collection: Collection; onClose: () => void }) {
  const [placing, setPlacing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const quest = findQuest(reward.questId);
  async function place(index: number) {
    setSaving(true); setError(false);
    try { await updateShowcase(placeBadge(collection.showcase, reward.id, index)); setPlacing(false); } catch { setError(true); } finally { setSaving(false); }
  }
  return <Dialog title={v2().detail} onClose={onClose}><div className="badge-detail-art"><BadgeArt reward={reward} /></div>
    <h3>{reward.name || localize(quest.title)}</h3><p>{reward.description}</p><div className="experience-note"><strong>{localize(quest.title)}</strong><p>{new Date(checkIn.createdAt).toLocaleString(reward.language === 'zh' ? 'zh-CN' : 'en', { timeZone: 'Asia/Shanghai' })} · {TEXT.checkIn.reactions[checkIn.reaction]}</p>{checkIn.note && <blockquote>{checkIn.note}</blockquote>}</div>
    {reward.response && <p className="ai-response">{reward.response}</p>}<button className="button-primary" type="button" disabled={reward.id.startsWith('local:')} onClick={() => setPlacing(!placing)}>{v2().addShowcase}</button>
    {placing && <fieldset className="slot-picker"><legend>{v2().chooseSlot}</legend>{[0, 1, 2].map(i => <button className="button-outline" type="button" disabled={saving} key={i} onClick={() => void place(i)}>{v2().slot(i + 1)}</button>)}</fieldset>}{error && <p role="alert">{v2().retrySave}</p>}</Dialog>;
}
