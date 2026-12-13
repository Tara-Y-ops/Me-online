import { useEffect, useRef, useState } from 'react';
import { Bookmark, Sparkles, X } from 'lucide-react';
import type { Reward } from '../game/rewards';
import { v2 } from '../text/v2';

export function BadgeArt({ reward, reveal = false }: { reward: Reward; reveal?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [reward.imageUrl]);
  const ready = !!reward.imageUrl && !failed;
  return <div className={`badge-art ${ready ? 'badge-ready' : 'badge-pending'} ${reveal ? 'badge-reveal' : ''}`}>
    {ready ? <img src={reward.imageUrl} alt={reward.name} onError={() => setFailed(true)} /> : <Sparkles size={36} strokeWidth={1.2} aria-hidden="true" />}
    {!ready && <span className="badge-status">{v2().creating}</span>}
  </div>;
}
export function BadgeTile({ reward, onClick }: { reward: Reward; onClick: () => void }) {
  return <button type="button" className="badge-tile" onClick={onClick}><BadgeArt reward={reward} /><span className="badge-name">{reward.name || v2().creating}</span><time className="badge-date">{reward.day}</time></button>;
}
export function WeekProgress({ count }: { count: number }) {
  return <section className="week-progress" aria-label={v2().week}>
    <div className="section-line"><span><Bookmark size={16} aria-hidden="true" /> {v2().week}</span><strong>{v2().counts(count)}</strong></div>
    <progress max={3} value={Math.min(count, 3)} aria-label={v2().week} />
    <p>{count >= 3 ? v2().chapterReady : v2().remaining(3 - count)}</p>
  </section>;
}
export function EmptyState({ title, note }: { title: string; note?: string }) {
  return <div className="empty-state"><Sparkles size={28} aria-hidden="true" /><p>{title}</p>{note && <p className="hint">{note}</p>}</div>;
}
export function Dialog({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const target = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
    return () => { ref.current?.close(); target?.focus(); };
  }, []);
  return <dialog ref={ref} className="collection-dialog" onCancel={e => { e.preventDefault(); onClose(); }}><div className="dialog-heading"><h2>{title}</h2><button className="icon-button" type="button" onClick={onClose} aria-label={v2().close}><X /></button></div>{children}</dialog>;
}
