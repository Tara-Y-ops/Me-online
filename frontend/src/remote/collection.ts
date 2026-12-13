import { loadCheckIns, saveCheckIns } from '../storage/checkIns';
import { useEffect, useState } from 'react';
import { emptyCollection, type Collection } from '../game/rewards';
import { registerPersonalQuests } from '../game/quests';
import { loadJson, saveJson } from '../storage/localStore';
import { supabase } from './supabase';

const EVENT = 'me-online:collection';
let refreshing: Promise<void> | null = null;
export function loadCollection(): Collection { return loadJson<Collection>('collection') ?? emptyCollection(); }
export function saveCollection(value: Collection) {
  saveJson('collection', value);
  registerPersonalQuests(value.quests);
  window.dispatchEvent(new Event(EVENT));
}
export async function refreshCollection(): Promise<void> {
  if (!supabase || !navigator.onLine) return;
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const { data: { session } } = await supabase!.auth.getSession();
    if (!session) return;
    const owner = session.user.id;
    const { data, error } = await supabase!.functions.invoke('v2', { body: { action: 'collection' } });
    const { data: current } = await supabase!.auth.getSession();
    if (error || !data?.rewards || current.session?.user.id !== owner) return;
    const next = data as Collection;
    const previous = loadCollection();
    next.rewards = next.rewards.map(r => {
      const old = previous.rewards.find(x => x.id === r.id);
      return old?.imageUrl && old.imageExpiresAt && old.imageExpiresAt > Date.now() + 60000
        ? { ...r, imageUrl: old.imageUrl, imageExpiresAt: old.imageExpiresAt } : r;
    });
    if (next.checkIns) {
      const local = loadCheckIns();
      // Server wins only for the same completed task instance. Preserve
      // unsynced local check-ins and their original submission times.
      const merged = local.map(c => next.checkIns!.find(x => x.day === c.day && x.questId === c.questId) ?? c);
      for (const c of next.checkIns) if (!merged.some(x => x.day === c.day && x.questId === c.questId)) merged.push(c);
      saveCheckIns(merged.sort((a,b) => a.createdAt.localeCompare(b.createdAt)));
    }
    saveCollection(next);
  })().catch(() => undefined).finally(() => { refreshing = null; });
  return refreshing;
}
export async function updateShowcase(slots: (string | null)[]): Promise<void> {
  if (!supabase) throw new Error('Service unavailable');
  const { error } = await supabase.functions.invoke('v2', { body: { action: 'showcase', slots } });
  if (error) throw error;
  await refreshCollection();
}
export async function markChapterRead(id: string): Promise<void> {
  const c = loadCollection();
  saveCollection({ ...c, chapters: c.chapters.map(x => x.id === id ? { ...x, readAt: new Date().toISOString() } : x) });
  const pending = loadJson<string[]>('unuploadedReads') ?? [];
  saveJson('unuploadedReads', [...new Set([...pending, id])]);
  await flushReads();
}
export async function flushReads() {
  if (!supabase || !navigator.onLine) return;
  for (const id of loadJson<string[]>('unuploadedReads') ?? []) {
    const { error } = await supabase.functions.invoke('v2', { body: { action: 'read', id } });
    if (error) return;
    saveJson('unuploadedReads', (loadJson<string[]>('unuploadedReads') ?? []).filter(x => x !== id));
  }
}
export function useCollection(): Collection {
  const [value, setValue] = useState(loadCollection);
  useEffect(() => {
    const update = () => setValue(loadCollection());
    const refresh = () => { if (document.visibilityState === 'visible') { void flushReads().then(refreshCollection); } };
    window.addEventListener(EVENT, update);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    refresh();
    const timer = setInterval(refresh, 2000);
    return () => { clearInterval(timer); window.removeEventListener(EVENT, update); window.removeEventListener('online', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  const pending = loadJson<string[]>('unuploadedReads') ?? [];
  return { ...value, chapters: value.chapters.map(c => pending.includes(c.id) ? { ...c, readAt: c.readAt ?? 'pending' } : c) };
}
