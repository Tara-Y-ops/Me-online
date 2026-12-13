import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X, Leaf, Mountain, Coffee } from 'lucide-react';
import './review.css';
export const categories = [{
  zh: '开放性',
  en: 'Openness',
  color: '#6F80B2',
  result: '91.7% 开放',
  resultEn: '91.7% Explorer'
}, {
  zh: '尽责性',
  en: 'Discipline',
  color: '#4E8C86',
  result: '58.3% 随性',
  resultEn: '58.3% Free-flowing'
}, {
  zh: '外向性',
  en: 'Social energy',
  color: '#A5792E',
  result: '中立',
  resultEn: 'Neutral'
}, {
  zh: '宜人性',
  en: 'Warmth',
  color: '#AA677A',
  result: '83.3% 宜人',
  resultEn: '83.3% Caring'
}, {
  zh: '情绪稳定性',
  en: 'Calm',
  color: '#648554',
  result: '58.3% 敏感',
  resultEn: '58.3% Sensitive'
}];
export function Category({
  index = 0,
  en = false
}: {
  index?: number;
  en?: boolean;
}) {
  const c = categories[index];
  return <span className="category"><i style={{
      background: c.color
    }} aria-hidden="true" />{en ? c.en : c.zh}</span>;
}
export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet';
}) {
  return <button type="button" {...props} className={`button ${variant} ${className}`}>{children}</button>;
}
export function Modal({
  title,
  children,
  onClose
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.showModal();
    return () => {
      ref.current?.close();
      previous?.focus();
    };
  }, []);
  return <dialog ref={ref} className="review-dialog" aria-labelledby={id} onCancel={onClose} onClick={e => {
    if (e.target === e.currentTarget) onClose();
  }}>
    <div className="dialog-top"><h2 id={id}>{title}</h2><button type="button" className="icon-button" aria-label="关闭 / Close" onClick={onClose}><X size={20} /></button></div>{children}
  </dialog>;
}
export function Keepsake({
  kind = 0,
  size = 90,
  label = '收藏徽章',
  className = ''
}: {
  kind?: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const palette = [['#E9E3EF', '#A99AB8', '#716082'], ['#E3EBE0', '#9FAF97', '#5D7755'], ['#F1E5D7', '#C5AF8C', '#8D7352']][kind % 3];
  return <svg className={`keepsake ${className}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label}>
    <path d="M60 7 70 13 82 12 88 23 100 27 102 40 112 49 108 61 112 73 102 82 100 95 88 99 82 110 70 109 60 115 50 109 38 110 32 99 20 95 18 82 8 73 12 61 8 49 18 40 20 27 32 23 38 12 50 13Z" fill={palette[0]} />
    <circle cx="60" cy="61" r="41" fill="#FFFEFC" stroke={palette[1]} strokeWidth=".7" />
    <circle cx="60" cy="61" r="36" fill="none" stroke={palette[1]} strokeDasharray="1 4" strokeLinecap="round" opacity=".65" />
    {kind % 3 === 0 ? <><ellipse cx="61" cy="78" rx="29" ry="8" fill="#DDE5D8" opacity=".7" /><circle cx="76" cy="42" r="10" fill="#E7CCA0" opacity=".8" /><path d="m29 77 23-36 21 36Z" fill="#AEBEAA" /><path d="m49 77 22-26 21 26Z" fill="#C4D0BB" /><path d="m53 43 3 12 5 2" fill="none" stroke="#F8F8F0" strokeWidth="3" /><path d="M58 87c-8-8 18-17 9-28" fill="none" stroke="#FFFDF7" strokeWidth="4" /><path d="M30 78h61" stroke={palette[2]} strokeWidth="1.2" /></> : kind % 3 === 1 ? <><ellipse cx="59" cy="87" rx="23" ry="5" fill="#CCD7C4" opacity=".6" /><path d="M60 84V40" stroke={palette[2]} strokeWidth="2" strokeLinecap="round" /><path d="M60 65C37 65 32 46 36 40c19-1 27 10 24 25Z" fill="#B4C8A9" /><path d="M61 54c-3-18 10-24 24-25 3 12-6 26-24 25Z" fill="#96B193" /><path d="m42 47 18 18m1-11 17-18" stroke={palette[2]} strokeWidth="1" fill="none" /><path d="M45 80h30l-4 12H49Z" fill="#CEBDA9" /></> : <><ellipse cx="61" cy="84" rx="29" ry="6" fill="#DBC6A9" opacity=".5" /><path d="M77 48h7c18 0 15 25-4 24" fill="none" stroke="#A39078" strokeWidth="4" /><path d="M34 47h46v26c0 19-46 19-46 0Z" fill="#D6C2A8" /><path d="M39 51h36" stroke="#F7EFE5" strokeWidth="2" /><path d="M49 38c-10-7 9-10 0-17m16 17c-10-7 9-10 0-17" fill="none" stroke="#AA99A7" strokeWidth="1.5" strokeLinecap="round" /><path d="M56 60v14m-5-7h10" stroke="#FFF9EF" strokeWidth="2" /></>}
  </svg>;
}
export function Cover({
  compact = false
}: {
  compact?: boolean;
}) {
  return <svg className={`cover-art ${compact ? 'compact' : ''}`} viewBox="0 0 390 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="390" height="160" fill="#E9E2EE" /><ellipse cx="75" cy="138" rx="170" ry="86" fill="#DDD6E8" opacity=".8" /><ellipse cx="286" cy="169" rx="194" ry="101" fill="#DDE5D7" /><ellipse cx="344" cy="195" rx="166" ry="101" fill="#BCCDB5" opacity=".5" /><circle cx="297" cy="47" r="25" fill="#FBF7ED" opacity=".9" />
    <path d="M-10 140C79 69 106 165 179 111s153-21 222 5" fill="none" stroke="#FBFAF7" strokeWidth="2" opacity=".8" />
    <path d="M327 133c-4-24 4-40 18-55m-13 43c-17-1-22-11-20-20 14-1 22 9 20 20Zm4-17c0-15 11-22 24-20-1 12-11 20-24 20Z" fill="#91A68A" stroke="#73886E" strokeWidth="1.2" />
  </svg>;
}
export function SectionTitle({
  number,
  title,
  note
}: {
  number: string;
  title: string;
  note?: string;
}) {
  return <div className="section-title"><span>{number}</span><h2>{title}</h2>{note && <p>{note}</p>}</div>;
}
const poles = [{
  low: '保守',
  high: '开放',
  lowEn: 'Reserved',
  highEn: 'Open',
  score: 91.7
}, {
  low: '随性',
  high: '尽责',
  lowEn: 'Free-flowing',
  highEn: 'Conscientious',
  score: 41.7
}, {
  low: '内向',
  high: '外向',
  lowEn: 'Introverted',
  highEn: 'Extraverted',
  score: 50
}, {
  low: '独立',
  high: '宜人',
  lowEn: 'Independent',
  highEn: 'Agreeable',
  score: 83.3
}, {
  low: '敏感',
  high: '稳定',
  lowEn: 'Sensitive',
  highEn: 'Steady',
  score: 41.7
}];
export function PersonalityBar({
  index,
  en = false
}: {
  index: number;
  en?: boolean;
}) {
  const c = categories[index],
    p = poles[index];
  const side = p.score === 50 ? 'neutral' : p.score > 50 ? 'right' : 'left';
  const amount = p.score > 50 ? p.score : 100 - p.score;
  return <div className="personality-row" data-side={side}>
    <div className="personality-heading"><Category index={index} en={en} /><strong>{en ? c.resultEn : c.result}</strong></div>
    <div className="personality-track" role="img" aria-label={`${en ? c.en : c.zh}: ${en ? c.resultEn : c.result}`}>
      {side === 'neutral' ? <span className="personality-neutral" style={{
        background: c.color
      }} /> : <span className="personality-fill" style={{
        background: c.color,
        width: `${amount}%`,
        [side]: 0
      }} />}
    </div>
    <div className="personality-poles"><span>{en ? p.lowEn : p.low}</span><span>{en ? p.highEn : p.high}</span></div>
  </div>;
}