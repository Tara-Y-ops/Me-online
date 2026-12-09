export const attributes = ['curiosity', 'discipline', 'socialEnergy', 'warmth', 'calm'];
export function weekOf(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}
export function currentWeek(now = new Date()) { return weekOf(new Date(now.getTime() + 4 * 3600000).toISOString().slice(0, 10)); }
export function weekEnd(week: string) { return new Date(Date.parse(`${week}T04:00:00+08:00`) + 7 * 86400000).toISOString(); }
export function keyOf(c: { created_at: string; quest_id: string }) { return `${new Date(c.created_at).toISOString()}|${c.quest_id}`; }
export function requiredText(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error('Invalid generated text');
  return value.trim();
}
export function normalized(value: string) { return value.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, ''); }
export function validateQuest(raw: Record<string, unknown>, attribute: string, pole: string, titles: Set<string>) {
  if (!attributes.includes(attribute) || !['low','high'].includes(pole)) throw new Error('Invalid category');
  const result: Record<string, unknown> = { attribute, pole, category: 'personal' };
  for (const field of ['title','description','doneWhen']) {
    const localized = raw[field] as Record<string, unknown>;
    if (!localized) throw new Error('Missing bilingual text');
    result[field] = { zh: requiredText(localized.zh, field === 'title' ? 100 : 1200), en: requiredText(localized.en, field === 'title' ? 160 : 1600) };
  }
  if (typeof raw.minutes !== 'number' || !Number.isInteger(raw.minutes) || raw.minutes < 1 || raw.minutes > 120) throw new Error('Invalid duration');
  result.minutes = raw.minutes;
  const title = result.title as { zh: string; en: string };
  if (titles.has(normalized(title.zh)) || titles.has(normalized(title.en))) throw new Error('Duplicate quest');
  titles.add(normalized(title.zh)); titles.add(normalized(title.en));
  return result;
}
