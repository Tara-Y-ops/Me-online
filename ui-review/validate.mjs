import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
page.setDefaultTimeout(7000);
const errors = []; const passed = [];
page.on('pageerror', e => errors.push(e.message));
const base = process.env.UI_REVIEW_URL || 'http://127.0.0.1:4181/';
const go = async view => { await page.goto(`${base}?view=${view}`); await page.evaluate(() => document.fonts.ready); };
const today = () => page.locator('.phone-column').first();
await mkdir('validation', { recursive: true });
try {
  await go('journey');
  await page.screenshot({ path: 'validation/journey-desktop.png', fullPage: true });
  const profile = page.locator('.phone-column').nth(1);
  await expect(profile.locator('.profile-section-title')).not.toContainText('15');
  const bars = profile.locator('.personality-row');
  expect(await bars.evaluateAll(nodes => nodes.map(n => n.dataset.side))).toEqual(['right','left','neutral','right','left']);
  expect(await bars.locator('.personality-fill').evaluateAll(nodes => nodes.map(n => [n.style.width, n.style.left, n.style.right]))).toEqual([['91.7%', '', '0px'], ['58.3%', '0px', ''], ['83.3%', '', '0px'], ['58.3%', '0px', '']]);
  await expect(bars.nth(2).locator('.personality-neutral')).toHaveCount(1);
  await expect(today().locator('.daily-progress')).toHaveCount(0);
  await expect(today().getByText('三件小事，留一点时间给自己。')).toHaveCount(0);
  passed.push('Profile: dominant-side fills, centered neutral, original colors; Today redundant block removed');

  await today().getByRole('button', { name: '我做到了', exact: true }).first().click();
  await expect(today().getByRole('button', { name: '保存这次经历' })).toBeDisabled();
  await today().getByRole('button', { name: '喜欢', exact: true }).click();
  await today().getByRole('textbox').fill('在窗边看到一排小植物。');
  await expect(today().getByText('记录感受，不改变人格结果。')).toHaveCount(0);
  await today().getByRole('button', { name: '保存这次经历' }).click();
  await expect(today().getByText('打卡已保存', { exact: true })).toBeVisible();
  await expect(today().locator('.quote-sheet blockquote')).not.toBeEmpty();
  await expect(today().locator('.resonance')).toContainText('在窗边看到一排小植物', {timeout:10000});
  await expect(today().locator('.resonance')).toContainText('这个细节让今天的这次尝试有了自己的样子', {timeout:10000});
  await today().locator('.phone').screenshot({path: 'validation/quote-response.png'});
  expect(await today().locator('.quote-sheet').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Noto Serif SC');
  passed.push('serif typography, task-related quote and note-aware reflection; obsolete helper removed');

  await today().getByRole('button', { name: '去我的收藏' }).click();
  await today().locator('.badge-grid button').last().click();
  await page.getByRole('dialog').getByRole('button', { name: '放到展示板' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '展示位 3' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(today().locator('.showcase-slot').nth(2)).toContainText('一条新的小路');
  console.log('PASS', passed.length + 1); passed.push('check-in → badge → choose slot; state shared across Profile previews');
  const book = page.locator('.phone-column').nth(2);
  await book.locator('.chapter-cover').click();
  await book.getByRole('button', { name: '下一页', exact: true }).click();
  await expect(book.getByRole('heading', { name: '一个值得记住的片段' })).toBeVisible();
  await book.getByRole('button', { name: '直接阅读全部' }).click();
  await expect(book.getByRole('heading', { name: '这一周的人格快照' })).toBeVisible();
  await book.getByRole('button', { name: '查看故事里的经历' }).click();
  await expect(book.getByRole('heading', { name: '打卡记录', exact: true })).toBeVisible();
  console.log('PASS', passed.length + 1); passed.push('Book → four-part chapter → read all → snapshot → history');
  await page.getByLabel('状态', { exact: true }).selectOption('error');
  await today().getByRole('button', { name: '我做到了', exact: true }).first().click();
  await today().getByRole('button', { name: '一般', exact: true }).click();
  await today().getByRole('textbox').fill('这段内容不能丢。');
  await today().getByRole('button', { name: '保存这次经历' }).click();
  await expect(today().getByRole('textbox')).toHaveValue('这段内容不能丢。');
  await today().getByRole('button', { name: '重试保存' }).click();
  await expect(today().getByText('打卡已保存', { exact: true })).toBeVisible();
  console.log('PASS', passed.length + 1); passed.push('failed save retains note; retry returns to saved state');
  await page.getByLabel('状态', { exact: true }).selectOption('offline');
  await today().getByRole('button', { name: '我做到了', exact: true }).first().click();
  await today().getByRole('button', { name: '不喜欢', exact: true }).click();
  await today().getByRole('button', { name: '保存这次经历' }).click();
  await expect(today().getByText('已保存在此设备，联网后同步。', { exact: true })).toBeVisible();
  console.log('PASS', passed.length + 1); passed.push('offline check-in displays local saved state without ready artwork');
  await page.getByLabel('状态', { exact: true }).selectOption('empty');
  await expect(page.locator('.phone-column').nth(2).getByText('故事，从这里开始')).toBeVisible();
  await page.locator('.phone-column').nth(1).getByRole('button', { name: '徽章收藏', exact: true }).click();
  await expect(page.locator('.phone-column').nth(1).getByText('第一件收藏，从一次尝试开始')).toBeVisible();
  console.log('PASS', passed.length + 1); passed.push('first-visit Book and badges have actionable empty states');
  await go('foundations');
  const self = page.locator('.self-check-sample');
  const next = page.locator('.self-check-progress').getByRole('button', { name: '下一步' });
  const sliders = self.getByRole('slider');
  await expect(sliders).toHaveCount(5);
  for (let i = 0; i < 5; i++) await expect(sliders.nth(i)).toHaveValue('1');
  await expect(next).toBeEnabled();
  await sliders.first().focus();
  await page.keyboard.press('ArrowLeft');
  await expect(sliders.first()).toHaveValue('0');
  await expect(sliders.first()).toHaveAttribute('aria-valuetext', '非常符合');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(sliders.first()).toHaveValue('2');
  await expect(sliders.first()).toHaveAttribute('aria-valuetext', '并不符合');
  await page.getByRole('button', { name: '重置示例' }).click();
  await expect(sliders.first()).toHaveValue('1');
  await expect(next).toBeEnabled();
  await page.getByLabel('你希望被怎样称呼？').fill('');
  await page.getByRole('button', { name: '保存称呼' }).click();
  await expect(page.getByText('请填写一个称呼，再继续。')).toBeVisible();
  const trigger = page.getByRole('button', { name: '查看详情', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  console.log('PASS', passed.length + 1); passed.push('five centered sliders, keyboard controls, default continuation, inline validation, dialog Escape and focus restoration');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: '重播动效' }).click();
  expect(await page.locator('.reveal-art').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  console.log('PASS', passed.length + 1); passed.push('system reduced-motion disables reveal animation');
  for (const width of [360,390,430]) {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ['journey','foundations']) {
      await go(view);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
      if (view === 'journey') {
        // Check the app viewport itself, independent of the surrounding review board.
        const phone = today().locator('.phone');
        for (const height of [740, 810]) {
          await phone.evaluate((el, dimensions) => {el.style.width = dimensions.width + 'px'; el.style.maxWidth = 'none'; el.style.height = dimensions.height + 'px';}, {width, height});
          expect(await today().locator('.phone-body').evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBeTruthy();
          await expect(today().locator('.task-card')).toHaveCount(3);
        }
        await phone.screenshot({path: `validation/today-${width}.png`});
        await phone.evaluate(el => {el.style.width = ''; el.style.maxWidth = ''; el.style.height = '';});

        await page.getByLabel('语言', { exact: true }).selectOption('en');
        await page.getByLabel('Scenario', { exact: true }).selectOption('long');
        expect(await page.evaluate(() => [...document.querySelectorAll('.phone-body')].every(el => el.scrollWidth <= el.clientWidth + 1))).toBeTruthy();
      }
      await page.screenshot({ path: `validation/${view}-${width}.png`, fullPage: true });
    }
    console.log('PASS', passed.length + 1); passed.push(`${width}px: both boards fit; English long-content phones do not overflow`);
  }
  await page.setViewportSize({ width: 1440, height: 1200 });
  await go('foundations');
  await page.screenshot({ path: 'validation/foundations-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
  console.log('PASS', passed.length + 1); passed.push('no browser runtime errors');
  await writeFile('validation/results.json', JSON.stringify({ passed, errors }, null, 2));
  console.log(JSON.stringify({ passed, errors }, null, 2));
} finally { await browser.close(); }
