import { test, expect } from '../sdk.mjs';

test('宿主入口→认音手册→扩展练习', { tags: ['smoke', 'navigation'] }, async ({ page }) => {
  await page.open('feed');
  await page.waitForText('高音谱号入门');

  // 宿主入口进入落地页，首屏承接认音手册
  await page.follow('去认音手册');
  await expect(page).toHaveRoute('pages/index/index');
  await page.waitForText('完整音符表');
  await page.screenshot({ path: 'landing-manual.png' });
  await expect(page).toContainText('认音手册');
  await expect(page).toContainText('线上：E G B D F');
  await expect(page).toContainText('下加一线');

  // 音效按钮反馈（手册第 3 个听一听对应第一线 E，顺序固定：下加一线→第五线）
  await page.getByRole('button', { name: '听一听' }).nth(2).click();
  await expect(page).toContainText('播放中…');

  // 进入扩展练习
  await page.getByRole('button', { name: '开始扩展练习' }).click();
  await expect(page).toHaveRoute('pages/quiz/index');
  await page.waitForText('第 1 题 / 共 5 题');
  await page.screenshot({ path: 'landing-quiz.png' });
  await expect(page).toContainText('谱面上这个音是哪个？');

  // 第一题答对：第三线 B
  await page.getByRole('button', { name: 'B' }).click();
  await expect(page).toContainText('太棒啦！');
  await expect(page).toContainText('B 是 si，第三线上就是它。');
  await page.getByRole('button', { name: '下一题' }).click();
  await page.waitForText('第 2 题 / 共 5 题');

  // 第二题答错：第一间 F，误选 A
  await page.getByRole('button', { name: 'A' }).click();
  await expect(page).toContainText('再看一看哦');
  await expect(page).toContainText('第一间上是 fa（F），再记一遍～');
  await page.getByRole('button', { name: '听一听' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.waitForText('第 3 题 / 共 5 题');
});
