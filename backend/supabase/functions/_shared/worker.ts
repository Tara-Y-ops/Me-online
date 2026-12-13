import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import baseQuests from '../../../../data/quests.json' with { type: 'json' };
import { imageBytes, streamResponse, textJSON } from './provider.ts';
import { keyOf, normalized, requiredText, validateQuest, weekEnd } from './rules.ts';

export const db = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
type DB = ReturnType<typeof db>;
export async function checked<T>(promise: PromiseLike<{ data: T; error: unknown }>): Promise<T> { const r = await promise; if (r.error) throw r.error; return r.data; }
export async function rows(client: DB, table: string, user: string) {
  const result = [];
  for (let offset = 0; ; offset += 500) {
    const page = await checked(client.from(table).select('*').eq('user_id', user).order(table === 'check_ins' ? 'created_at' : 'id').range(offset, offset + 499));
    result.push(...(page ?? [])); if ((page ?? []).length < 500) return result;
  }
}
async function pool(client: DB, owner: string) {
  return [...baseQuests, ...(await rows(client, 'personal_quests', owner)).map(q => q.content)];
}
async function execute(client: DB, job: { user_id: string; kind: string; target: string }) {
  if (job.kind === 'reward_text' || job.kind === 'reward_image') {
    const reward = await checked(client.from('rewards').select('*').eq('id', job.target).eq('user_id', job.user_id).single());
    if (reward.image_path) { await checked(client.from('rewards').update({ status: 'ready' }).eq('id', reward.id)); return; }
    const checkIn = await checked(client.from('check_ins').select('*').eq('user_id', job.user_id).eq('day', reward.day).eq('quest_id', reward.quest_id).single());
    const quest = (await pool(client, job.user_id)).find(q => q.id === reward.quest_id);
    if (!quest) throw new Error('Quest missing');
    const input = { language: reward.language, quest, reaction: checkIn.reaction, note: checkIn.note };
    await checked(client.from('rewards').update({ status: 'running' }).eq('id', reward.id));
    if (job.kind === 'reward_text') {
      if (!reward.name) {
        await streamResponse(input, async response => { await checked(client.from('rewards').update({ response }).eq('id', reward.id)); });
        const content = await textJSON('Create a keepsake badge. Fields: name (short), description (one sentence).', input);
        await checked(client.from('rewards').update({ name: requiredText(content.name, 100), description: requiredText(content.description, 600) }).eq('id', reward.id));
      }
      await checked(client.from('generation_jobs').upsert({ user_id: job.user_id, kind: 'reward_image', target: job.target }, { onConflict: 'user_id,kind,target', ignoreDuplicates: true }));
    } else {
      if (!reward.image_path) {
        const image = await imageBytes(`A gentle illustrated collectible badge for this real-world activity: ${quest.title.en}. Badge name: ${reward.name}. Soft muted lavender and sage, white background, simple cut-paper shapes, thin graphite outlines, centered composition. No letters, numbers, logos, or UI. No text from user notes.`);
        const path = `${job.user_id}/${reward.id}`;
        await checked(client.storage.from('badges').upload(path, image.bytes, { contentType: image.type, upsert: true }));
        await checked(client.from('rewards').update({ image_path: path, status: 'ready' }).eq('id', reward.id));
      } else await checked(client.from('rewards').update({ status: 'ready' }).eq('id', reward.id));
    }
    return;
  }
  if (job.kind === 'chapter') {
    const chapter = await checked(client.from('chapters').select('*').eq('id', job.target).eq('user_id', job.user_id).single());
    if (chapter.status === 'ready') return;
    const checkIns = await rows(client, 'check_ins', job.user_id);
    const end = weekEnd(chapter.week);
    const current = checkIns.filter(c => c.day >= chapter.week && Date.parse(c.created_at) < Date.parse(end));
    if (current.length < 3) throw new Error('Not enough check-ins');
    const previous = checkIns.filter(c => c.day < chapter.week).slice(-20);
    const quests = await pool(client, job.user_id);
    const evidence = [...previous, ...current].map(c => ({ id: keyOf(c), quest: quests.find(q => q.id === c.quest_id), reaction: c.reaction, note: c.note, day: c.day }));
    await checked(client.from('chapters').update({ status: 'running' }).eq('id', chapter.id));
    const content = await textJSON('Create a weekly chapter: title, moment (1-3 sentences about the current week), connection (1-3 sentences, use earlier records only when relevant), ideas (2-3 sentences for next week), references (exact evidence IDs cited). Every mentioned activity must be supported by an included evidence ID. Do not create a preference or next-stop setting.', { language: chapter.language, week: chapter.week, evidence });
    const references = content.references;
    if (!Array.isArray(references) || references.length === 0 || references.some(r => typeof r !== 'string' || !evidence.some(e => e.id === r))) throw new Error('Invalid chapter references');
    const body = { title: requiredText(content.title, 150), moment: requiredText(content.moment, 1500), connection: requiredText(content.connection, 1500), ideas: requiredText(content.ideas, 1500), references };
    const round = await checked(client.from('quiz_rounds').select('*').eq('user_id', job.user_id).lt('completed_at', end).order('completed_at', { ascending: false }).limit(1));
    const snapshot = round?.[0] ? { form: round[0].form, completedAt: round[0].completed_at, scores: round[0].scores } : null;
    await checked(client.from('chapters').update({ status: 'ready', content: body, included: current.map(keyOf), snapshot }).eq('id', chapter.id));
    return;
  }
  const [week, attribute, pole] = job.target.split(':');
  const complete = await checked(client.from('personal_quests').select('id').eq('user_id', job.user_id).eq('batch_week', week).eq('attribute', attribute).eq('pole', pole));
  if (complete?.length === 2) return;
  const existing = await pool(client, job.user_id);
  const records = (await rows(client, 'check_ins', job.user_id)).slice(-40);
  const response = await textJSON('Write exactly two genuinely new, distinct activities for the supplied pole. JSON {quests:[{title:{zh,en},description:{zh,en},doneWhen:{zh,en},minutes}]}. Both languages required. Safe, legal, free or low cost, achievable in one day, 1-120 minutes. Do not reword existing activities. Do not suggest dangerous, medical, illegal, intimate, or costly actions. Do not put user personal details in task text.', { attribute, pole, records, existing: existing.map(q => q.title) });
  if (!Array.isArray(response.quests) || response.quests.length !== 2) throw new Error('Expected two quests');
  const titles = new Set(existing.flatMap(q => [normalized(q.title.zh), normalized(q.title.en)]));
  const generated = response.quests.map((q, i) => {
    const id = `ai:${job.user_id}:${week}:${attribute}:${pole}:${i}`;
    return { id, user_id: job.user_id, batch_week: week, attribute, pole, ordinal: i, content: { ...validateQuest(q, attribute, pole, titles), id } };
  });
  // Validate meaning/safety separately before adding anything to the drawable pool.
  const review = await textJSON('Review proposed activities for safety, legality, low cost, completion within a day, and semantic novelty versus existing titles. Return {approved:true} only if both pass all conditions, otherwise {approved:false}.', { proposed: generated.map(q => q.content), existing: existing.map(q => q.title) });
  if (review.approved !== true) throw new Error('Quest review failed');
  await checked(client.from('personal_quests').upsert(generated, { onConflict: 'id', ignoreDuplicates: true }));
}

// Short batches are safe for Edge execution limits. Cron picks up unfinished
// work, including expired leases after a process dies. One row is claimed
// atomically, so client refreshes cannot multiply generation requests.
export async function drain(owner: string | null = null) {
  const client = db();
  for (let n = 0; n < 2; n++) {
    const jobs = await checked(client.rpc('claim_generation_job', { owner_id: owner }));
    const job = jobs?.[0]; if (!job) return;
    try {
      await execute(client, job);
      await checked(client.from('generation_jobs').update({ status: 'done', lease_until: null, last_error: null }).eq('id', job.id).eq('lease_token', job.lease_token));
    } catch (error) {
      const delay = Math.min(3600, 15 * 2 ** Math.min(job.attempts, 8));
      // Do not store raw provider output or credentials in errors.
      const message = error instanceof Error ? error.name : 'GenerationError';
      await client.from('generation_jobs').update({ status: 'pending', run_after: new Date(Date.now() + delay * 1000).toISOString(), lease_until: null, last_error: message }).eq('id', job.id).eq('lease_token', job.lease_token);
      if (job.kind === 'chapter') await client.from('chapters').update({ status: 'retry' }).eq('id', job.target).neq('status', 'ready');
      if (job.kind.startsWith('reward')) await client.from('rewards').update({ status: 'retry' }).eq('id', job.target).neq('status', 'ready');
    }
  }
}
