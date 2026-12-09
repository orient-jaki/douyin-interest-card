import { test, expect } from '../sdk.mjs';

test('小卡 343×300：初始态与答题结果态在框内', { tags: ['frame', 'small'] }, async ({ page }) => {
  await page.open('feed');
  await page.setCardFrame({ width: 343, height: 300 });
  await page.waitForText('高音谱号入门');
  await page.screenshot({ path: 'small-cover.png' });
  await page.assertCardLayout({
    width: 343,
    height: 300,
    contain: ['.page-cover', '.cover-eyebrow', '.cover-subtitle', '.cover-desc', '.widget-primary-cta'],
    disjoint: ['.cover-eyebrow', '.cover-subtitle', '.cover-desc'],
  });

  // 走到第一题并答对，检查结果态（关闭弹窗后出现下一题按钮）
  await page.getByRole('button', { name: '开始学习' }).click();
  await expect(page).toContainText('点击谱面上的音符，听一听它的声音');
  await page.getByRole('button', { name: '开始练习' }).click();
  await expect(page).toContainText('第 1 题 / 共 3 题');
  await page.getByRole('button', { name: '选项 G' }).click();
  await expect(page).toContainText('太棒啦！');
  await page.getByRole('button', { name: '知道了' }).click();
  await expect(page).toContainText('下一题');

  await page.screenshot({ path: 'small-quiz-result.png' });
  await page.assertCardLayout({
    width: 343,
    height: 300,
    contain: ['.widget-header', '.quiz-prompt', '.staff-zone--quiz', '.quiz-options', '.widget-primary-cta'],
    disjoint: ['.quiz-prompt', '.staff-zone--quiz', '.quiz-options'],
  });
});
