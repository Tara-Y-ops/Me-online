import { Check } from 'lucide-react';
import { BadgeArt, WeekProgress } from '../../components/CollectionUI';
import { gameWeekStart } from '../../game/chinaTime';
import { checkInKey, inWeek, mergeRewards } from '../../game/rewards';
import type { CheckIn } from '../../game/types';
import { useCollection } from '../../remote/collection';
import { loadCheckIns } from '../../storage/checkIns';
import { loadLanguage } from '../../storage/language';
import { TEXT } from '../../text';
import { v2 } from '../../text/v2';

export function CheckInResultCard({ checkIn, onDone }: { checkIn: CheckIn; onDone: () => void }) {
  const collection = useCollection();
  const reward = mergeRewards([checkIn], collection, loadLanguage())[0];
  const synced = collection.syncedKeys.includes(checkInKey(checkIn));
  return <div className="result-backdrop"><div className="result-card reward-card">
    <span className="result-check"><Check size={28} aria-hidden="true" /></span>
    <h1 className="result-title">{synced ? v2().saved : v2().offline}</h1>
    <p className="ai-response" aria-live="polite" aria-atomic="true">{reward.response || v2().replyPending}</p>
    <div className="reward-art"><BadgeArt reward={reward} reveal /></div>
    {reward.name && <h2>{reward.name}</h2>}{reward.description && <p>{reward.description}</p>}
    {!reward.imageUrl && <p className="hint">{v2().working}</p>}
    <WeekProgress count={inWeek(loadCheckIns(), gameWeekStart()).length} />
    <button type="button" className="button-primary" onClick={onDone}>{TEXT.checkInResult.done}</button>
  </div></div>;
}
