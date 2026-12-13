import { test, expect } from '@playwright/test';

test('check-in, generated badge, showcase, chapter and reload form one flow', async ({ page }) => {
  const owner = '11111111-1111-4111-8111-111111111111';
  const attributes = ['curiosity','discipline','socialEnergy','warmth','calm'];
  const scores = Object.fromEntries(attributes.map(a => [a,60]));
  const previous = ['cur-02','cur-03','cur-04'].map((questId,i) => ({ questId, day:'2026-12-06', createdAt:`2026-12-06T1${i}:00:00.000Z`, kind:'home', reaction:'liked', note:'A real experience', attribute:'curiosity' }));
  const key = (c: {createdAt: string;questId: string}) => `${c.createdAt}|${c.questId}`;
  const collection = { rewards: [] as Record<string,unknown>[], quests: [], showcase: [null,null,null] as (string|null)[], syncedKeys: previous.map(key), chapters: [{ id:'chapter-1',week:'2026-11-30',status:'ready',language:'en',title:'A different route',moment:'You took a different route.',connection:'You tried three new experiences.',ideas:'Try noticing one detail next week.',references:[key(previous[0])],included:previous.map(key),snapshot:null,readAt:null as string|null }] };
  await page.clock.install({ time: new Date('2026-12-09T04:00:00Z') });
  await page.route('https://example.supabase.co/**', async route => {
    const url = route.request().url();
    if (url.includes('/auth/v1/user')) return route.fulfill({json:{id:owner,aud:'authenticated',role:'authenticated',email:'test@example.com'}});
    if (url.includes('/rest/v1/check_ins')) {
      for (const c of route.request().postDataJSON() ?? []) {
        const recordKey = `${new Date(c.created_at).toISOString()}|${c.quest_id}`;
        if (collection.syncedKeys.includes(recordKey)) continue;
        collection.syncedKeys.push(recordKey);
        collection.rewards.push({id:'badge-1',questId:c.quest_id,day:c.day,createdAt:c.created_at,language:'en',name:'The small discovery',description:'A keepsake from your own experience.',response:'You made room for something new today.',status:'ready',imageUrl:'https://assets.example/badge.svg'});
      }
      return route.fulfill({status:201,json:[]});
    }
    if (url.includes('/functions/v1/v2')) {
      const body = route.request().postDataJSON();
      if (body.action === 'showcase') collection.showcase = body.slots;
      if (body.action === 'read') collection.chapters[0].readAt = new Date().toISOString();
      return route.fulfill({json:body.action === 'collection' ? collection : {ok:true}});
    }
    return route.fulfill({status:201,json:[]});
  });
  await page.route('https://assets.example/**', route => route.fulfill({ contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#b8a4d1"/></svg>' }));
  await page.addInitScript(({ owner, scores, attributes, previous }) => {
    if (localStorage.getItem('e2e-initialized')) return;
    const save = (key: string,value: unknown) => localStorage.setItem('me-online:'+key,JSON.stringify(value));
    save('language','en'); save('profile',{name:'Clare',consentedAt:'2026-12-01T00:00:00Z'});
    save('character',{scores,sides:Object.fromEntries(attributes.map(a=>[a,'high'])),createdAt:'2026-12-01T00:00:00Z'});
    save('playerSetup',{selfCheck:Object.fromEntries(attributes.map(a=>[a,'yes'])),questStyle:'comfort',focusAttributes:['curiosity'],completedAt:'2026-12-01T00:00:00Z'});
    save('today',{day:'2026-12-09',quests:[{questId:'cur-01',kind:'home'},{questId:'cur-05',kind:'stretch'},{questId:'dis-01',kind:'home'}],doneQuestIds:[],swapUsed:false});
    save('checkIns',previous);
    localStorage.setItem('sb-example-auth-token',JSON.stringify({access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+86400,expires_in:86400,token_type:'bearer',user:{id:owner,aud:'authenticated',role:'authenticated'}}));
    localStorage.setItem('e2e-initialized','true');
  }, { owner,scores,attributes,previous });
  const errors: string[] = []; page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button',{name:'I did it',exact:true}).first().click();
  await page.getByRole('radio',{name:'Liked',exact:true}).click();
  await page.locator('textarea').fill('A small surprise.');
  await page.getByRole('button',{name:/save/i}).click();
  await expect(page.getByText('The small discovery',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await page.getByRole('button',{name:'Profile',exact:true}).click();
  await page.getByRole('tab',{name:'Badges'}).click();
  await page.getByRole('button',{name:/The small discovery/}).click();
  await page.getByRole('button',{name:'Add to showcase'}).click();
  await page.getByRole('button',{name:'Showcase slot 1'}).click();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  expect(collection.showcase[0]).toBe('badge-1');
  await page.getByRole('button',{name:/^Book/}).click();
  await page.getByRole('button',{name:/A different route/}).click();
  await page.getByRole('button',{name:'Read all'}).click();
  await expect(page.getByText('You took a different route.',{exact:true})).toBeVisible();
  await expect.poll(()=>collection.chapters[0].readAt).not.toBeNull();
  await page.reload();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('me-online:checkIns')!).length)).toBe(4);
  expect(collection.rewards).toHaveLength(1);
  expect(errors).toEqual([]);
  await page.screenshot({path:'test-results/v2-today.png',fullPage:true});
});
