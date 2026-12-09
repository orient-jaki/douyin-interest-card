import { test, expect } from '../sdk.mjs';

test('较高卡 370×442：同一业务状态的对照检查', { tags: ['frame', 'medium'] }, async ({ page }) => {
  await page.open('feed');
  await page.setCardFrame({ width: 370, height: 442 });
  await page.waitForText('高音谱号入门');
  await page.screenshot({ path: 'medium-cover.png' });
  await page.assertCardLayout({
    width: 370,
    height: 442,
    contain: ['.page-cover', '.cover-eyebrow', '.cover-subtitle', '.cover-desc', '.widget-primary-cta'],
    disjoint: ['.cover-eyebrow', '.cover-subtitle', '.cover-desc'],
  });

  // 与小卡档相同的业务状态：第一题答对并关闭弹窗
  await page.getByRole('button', { name: '开始学习' }).click();
  await expect(page).toContainText('点击谱面上的音符，听一听它的声音');
  await page.getByRole('button', { name: '开始练习' }).click();
  await expect(page).toContainText('第 1 题 / 共 3 题');
  await page.getByRole('button', { name: '选项 G' }).click();
  await expect(page).toContainText('太棒啦！');
  await page.getByRole('button', { name: '知道了' }).click();
  await expect(page).toContainText('下一题');

  await page.screenshot({ path: 'medium-quiz-result.png' });
  await page.assertCardLayout({
    width: 370,
    height: 442,
    contain: ['.widget-header', '.quiz-prompt', '.staff-zone--quiz', '.quiz-options', '.widget-primary-cta'],
    disjoint: ['.quiz-prompt', '.staff-zone--quiz', '.quiz-options'],
  });
});
