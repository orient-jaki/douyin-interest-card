import { test, expect } from '../sdk.mjs';

test('卡内主流程：讲解热区→三题答对→总结→重刷与答错反馈', { tags: ['smoke', 'card-flow'] }, async ({ page }) => {
  await page.open('feed');
  await page.waitForText('高音谱号入门');
  await expect(page).toContainText('零基础 · 3 分钟');

  // 封面 → 讲解页
  await page.getByRole('button', { name: '开始学习' }).click();
  await expect(page).toContainText('点击谱面上的音符，听一听它的声音');
  await expect(page).toContainText('线上：E G B D F');
  await expect(page).toContainText('间上：F A C E');

  // 讲解页热区弹窗：音名 + 唱名 + 位置
  await page.getByRole('button', { name: '第一线上的音 E' }).click();
  await expect(page).toContainText('E · mi');
  await expect(page).toContainText('第一线上的音');
  await page.getByRole('button', { name: '播放这个音' }).click();
  await page.getByRole('button', { name: '知道了' }).click();
  await expect(page).not.toContainText('E · mi');

  // 讲解 → 第一题
  await page.getByRole('button', { name: '开始练习' }).click();
  await expect(page).toContainText('第 1 题 / 共 3 题');

  // 第一题答对：第二线 G
  await page.getByRole('button', { name: '选项 G' }).click();
  await expect(page).toContainText('太棒啦！');
  await expect(page).toContainText('G 是 sol，第二线上就是它。');
  await page.getByRole('button', { name: '知道了' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await expect(page).toContainText('第 2 题 / 共 3 题');

  // 第二题答对：第三间 C
  await page.getByRole('button', { name: '选项 C' }).click();
  await expect(page).toContainText('太棒啦！');
  await expect(page).toContainText('C 是 do，第三间上就是它。');
  await page.getByRole('button', { name: '知道了' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await expect(page).toContainText('第 3 题 / 共 3 题');

  // 第三题答对：第一线 E
  await page.getByRole('button', { name: '选项 E' }).click();
  await expect(page).toContainText('太棒啦！');
  await expect(page).toContainText('E 是 mi，第一线上就是它。');
  await page.getByRole('button', { name: '知道了' }).click();
  await page.getByRole('button', { name: '查看总结' }).click();

  // 总结页
  await expect(page).toContainText('记住这两行口诀');
  await expect(page).toContainText('线上：E G B D F');
  await expect(page).toContainText('多听多练，认谱就会越来越快。');

  // 重刷 → 回到第一题
  await page.getByRole('button', { name: '再来刷题' }).click();
  await expect(page).toContainText('第 1 题 / 共 3 题');

  // 重刷后答错反馈：第二线 G，误选 E
  await page.getByRole('button', { name: '选项 E' }).click();
  await expect(page).toContainText('再看一看哦');
  await expect(page).toContainText('第二线上是 sol（G），再记一遍～');
  await page.getByRole('button', { name: '播放这个音' }).click();
  await page.getByRole('button', { name: '知道了' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await expect(page).toContainText('第 2 题 / 共 3 题');
});
