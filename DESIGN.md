Surface: both
任务与核心交互：五线谱认音小课堂｜高音谱号入门。卡内 8 页点击式流程（封面→讲解→选曲→曲谱弹奏→3 道选择题→总结），点击音符听单音、选一首小曲照着五线谱用琴键弹奏、答题得对错弹窗与解析；落地页承接完整认音手册（11 个音符对照听音）与扩展练习。交互仅用点击按钮、琴键热区、弹窗反馈，不做拖拽或滚动嵌套。
视觉方向与参考依据：用户明确要求「简约干净、浅米白背景、低饱和柔和配色、扁平化矢量五线谱插画、线条清晰、字体清爽、轻松自学氛围」。目标是一张安静、清爽、像启蒙绘本的认音卡：浅米白底板承载手绘感五线谱与圆润音符，灰绿主色配暖棕文字，无渐变堆叠、无装饰粒子。背景底图为浅米白偏暖的扁平五线谱插画，底部低纹理赭黄延展承接面板。
唯一可见视觉重点：卡面主体是「五线谱 + 高音谱号 + 圆润音符」这套扁平矢量图形本身；讲题页高亮当前题对应音符；落地页延续同一五线谱图形语言，按纵向手册展开。
设计取舍：视觉主角是可点击的五线谱音符（CSS 绘制 5 条线 + 圆角椭圆符头 + 符干，谱号用透明 PNG），选择它是因为音符位置必须精确对应线间、且点击热区即音符本身——用图片+绝对定位热区在两档槽位下风险高，CSS 绘制完全可控、体积小、加载快。玩法核心关系是「看谱—听音—记名—答题—反馈」，必须保住谱面可读、音符可点、反馈即时。阅读顺序：上提示→中谱面→下操作。留白用于呼吸感，不堆叠装饰。
OpenCard 主题（涉及时）：浅米白纸感半透明面板（非玻璃拟态），1px 暖棕弱边。完整语义 token（浅底深字）：
  --text-primary:#4A3B1F; --text-secondary:#6B5A38; --text-tertiary:#8A7548; --text-quaternary:#A8946A; --text-disabled:rgba(74,59,31,0.3); --text-inverse:#FDF7E9;
  --line-primary:#566E5C; --line-default:rgba(140,102,13,0.18); --line-subtle:rgba(140,102,13,0.1);
  --bg-primary:rgba(255,255,255,0.55); --bg-default:rgba(255,255,255,0.42); --bg-subtle:rgba(255,255,255,0.3);
  --item-bg:rgba(255,255,255,0.5); --item-border:rgba(140,102,13,0.16); --item-text:#4A3B1F;
  --item-selected-bg:rgba(86,110,92,0.16); --item-selected-border:#566E5C; --item-selected-text:#3A4D3F;
  --result-bg:rgba(86,110,92,0.1); --result-border:rgba(86,110,92,0.4);
  --status-success:#6B9E7A; --status-error:#C97862; --status-info:#5B7E9E; --status-warning:#C99A3A;
  --status-success-bg:rgba(107,158,122,0.16); --status-success-border:rgba(107,158,122,0.6);
  --status-error-bg:rgba(201,120,98,0.16); --status-error-border:rgba(201,120,98,0.6);
  --widget-bg:rgba(253,247,233,0.93); --widget-border:rgba(140,102,13,0.2); --widget-shadow:none;
  --cta-bg:#566E5C; --cta-fg:#FDF7E9;
  --staff-line:rgba(90,74,42,0.55); --note-fill:#566E5C; --note-highlight:#C99A3A;
素材计划：
  | ID | 用途/消费页面 | 来源/生产方式 | 显示尺寸/相对比例 | 透明/朝向 | 状态 | 资源映射位置 |
  | card-background | 卡面 9:16 底图 | GenImagesByText 16:9 生图→取色#fdf7e9→脚本拼接 9:16→transfer_file | 9:16 全屏 | 不透明 | 可用 | feed/feed-card.json CardBackgroundUrl |
  | treble-clef | 讲解页/题页/落地页高音谱号 | GenImagesByText 白底单色谱号→抠白转透明→统一灰绿 | 卡内高约 4.6rem，落地页高约 6rem | 透明 PNG | 可用 | opencard 代码 Image + 落地页 Image，CDN 稳定 URL |
  | note-audio(c4~f5 共11) | 点击音符/答题播放单音 | Python 正弦+谐波+包络合成 1.4s WAV→transfer_file | 1-2s 单音 | — | 可用 | server CardData + /api/lesson/manual 下发 URL |
  | app-icon | 基础信息图标 | GenImagesByText 200×200 | 200×200 | 不透明 | 待生成 | microapp_save_data_info appIcon |
代表素材与全套检查：背景已目检（上半扁平五线谱+音符+谱号，下半低纹理赭黄延展，顶部轻遮罩），谱号已目检（完整 G clef、灰绿、透明、细长比例）。11 个单音为 22050Hz 16bit 1.4s 纯净正弦+谐波合成，无版权。无额外主体素材需求（五线谱与音符为 CSS 程序化绘制，属「图形结构本身是操作对象」无图资格）。

OpenCard
Layout: Test/illustrated（文字选项答题变体，讲解页与总结页用最小骨架扩展）
Components: 无需独立 Component 参考；五线谱+音符为业务内 CSS 绘制，弹窗为业务内浮层
分区：
  Header：页 2-6 显示当前步骤/题号（如「讲解」「小星星 · 3/14」「第 2 题 / 共 3 题」），有独立进度语义；曲谱弹奏页右侧带「换一首」；页 1、页 7 无 Header
  Body：各页主体（封面文案 / 五线谱+音符+口诀 / 曲目列表 / 曲谱+琴键 / 题谱面+选项 / 口诀回顾）
  Footer：每页主操作按钮（开始学习 / 开始练习 / 直接去答题 / 跳过弹奏或去答题 / 下一题 / 查看总结 / 再来刷题）
Header 内 Tag：无
组件字段：
  cover: subtitle,descLines[],ctaLabel
  lesson: hint, lineNotes(5), spaceNotes(4), lineMnemonic, spaceMnemonic, ctaLabel
  songPicker: hint, songs(3), keyboard(8), ctaLabel, skipLabel；每个 song: id,name,desc,phraseSize,notes(noteName,slot,audioUrl)；每个 keyboard key: key,label,solfa,audioUrl
  quiz: index,total,prompt,positionLabel,noteName,solfa,audioUrl,correctOption,options(4),correctTitle,correctDetail,wrongTitle,wrongDetail,ctaLabel,ctaLabel2(末题)
  summary: title,mnemonicLines[],tip,restartLabel
变体与状态：
  默认（封面/讲解/选曲/曲谱弹奏/题/总结）：按页渲染
  曲谱弹奏态：谱面展示当前乐句（小星星 7 音/句，其余 8 音/句），已弹音符填灰绿、当前音符描金高亮、未弹音符空心；下方 8 键琴键（C4~C5）点击发声，按对推进一个音，按错琴键闪珊瑚色并提示；整曲弹完显示「弹完啦」并出现【去答题】
  弹窗态（讲解点击音符 / 答题对错）：absolute 覆盖 widget-root，半透明遮罩 + 居中纸卡，含音名唱名/对错文案 +【播放这个音】+【知道了/下一题】；谱面区保持底层不消失
  Loading：Body 内「正在加载卡片内容～」status-message；Empty/Error：同 Body 内单文案 + 重试
状态信息：当前页阶段、谱面与音符、即时弹窗反馈（音名唱名/对错解析）、延后到落地页的完整手册与扩展练习
空间组织：
  封面：上部副标题大字 + 说明小字，中部留呼吸留白（不放空占位），下部【开始学习】footer
  讲解：上部一行 hint，中部五线谱区（谱号 + 5 线 + 9 圆角音符热区，flex 接收余高），口诀两行小字紧贴谱面下，下部【开始练习】
  选曲：上部一行 hint，中部三行曲目卡（曲名 + 一句说明 + 音符数，点击进入弹奏），下部 footer【直接去答题】
  曲谱弹奏：上部曲名说明与一句 hint，中部五线谱（谱号 + 5 线 + 当前乐句音符，按音高上下排列，含下加一线 C4），下部 8 键琴键 + 一行即时反馈，footer【跳过弹奏/去答题】
  答题：上部题号 + 题干一行，中部五线谱区（高亮目标音符用 note-highlight 描边/填色），下部 2×2 选项网格 + footer【下一题】（答完前隐藏）
  总结：上部标题，中部口诀回顾两行卡 + tip，下部【再来刷题】
交互：
  | 区域 | 动作 | 可见反馈 |
  | 封面【开始学习】 | 点击 | 切到讲解页 |
  | 讲解音符热区 | 点击 | 弹出音符弹窗（音名+唱名+位置+播放按钮），可播单音 |
  | 讲解【开始练习】 | 点击 | 切到选曲页 |
  | 选曲曲目卡 | 点击 | 进入该曲弹奏页，谱面从第一个音开始 |
  | 选曲【直接去答题】 | 点击 | 跳到题 1 |
  | 琴键 | 点击 | InnerAudioContext 播放对应音高；与当前音符一致则推进，否则琴键闪红并提示 |
  | 弹奏【换一首】 | 点击 | 回到选曲页，重置进度 |
  | 弹奏【跳过弹奏】/【去答题】 | 点击 | 跳到题 1 |
  | 答题选项 | 点击 | 立即弹对错弹窗 + 解析 + 播放按钮；关闭后 footer 出现【下一题/查看总结】 |
  | 弹窗【播放这个音】 | 点击 | InnerAudioContext 播放该音；onError 提示「播放失败，请重试」 |
  | 弹窗【知道了/下一题】 | 点击 | 关弹窗；答题页 footer 出现推进按钮 |
  | footer【下一题】 | 点击 | 切下一题 |
  | footer【查看总结】 | 点击 | 切总结页 |
  | 总结【再来刷题】 | 点击 | 回到题 1，清空答题进度 |
  需求要求承接本轮选择时：卡内不设卡内落地页入口，由宿主按钮进入落地页；落地页首屏承接「已完成入门 6 页」的延续，展示完整手册
两档布局：
  小档 343×300：封面省略多余说明保留副标题+一句说明+按钮；讲解谱面占中部主区，口诀缩为两行紧凑、hint 一行；选曲三行曲目卡紧凑；弹奏谱面压缩高度、琴键保持 48px 可点、反馈一行；答题省略题干上方冗余、选项 2×2 紧凑、谱面高亮音符可读；总结口诀卡紧凑。核心文字不缩字号。
  中档 370×442（弹性兼容更大屏）：谱面区与音符随余高等比舒展，琴键与曲目卡间距更舒适，选项高度与间距更舒适，口诀卡与 tip 展开；不出现大块空带。
  必需图（谱号 PNG）显示比例：高约 4.6rem 等比，裁切边界保留完整。
验收交接：
  功能/几何：8 页切换可达、音符热区点击有弹窗、选曲进入弹奏、琴键按对推进按错反馈、整曲完成后可去答题、答题对错判定正确、弹窗播放单音可触发、footer 推进按钮逻辑正确；小档谱面、琴键与选项无重叠无裁边、文字可读。
  视觉：浅米白纸感面板与背景协调、谱面线条清晰、音符圆润、主操作灰绿突出；两档无空带无压扁。
  运行环境/单位：vh/vw 按宿主内框，待实现侧实测。
参考资产：
  test-illustrated example.tsx: /workspace/project/.agent/skills/design-skill/assets/layout/test-illustrated/example.tsx
  test-illustrated example.css: /workspace/project/.agent/skills/design-skill/assets/layout/test-illustrated/example.css
适配方案：保留 test-illustrated 的「上部题干/中部主体/下部选项+footer 推进」阅读骨架与选项反馈语义；删除其固定薄荷绿/红色，改用本卡灰绿主操作与柔珊瑚错误色；题图替换为业务 CSS 五线谱；讲解页与总结页用最小骨架（无选项区）。谱面用 5 条 1px 横线 + 绝对定位圆角椭圆符头 + 符干 View 绘制，音符垂直位置按线/间百分比定位，水平居中或按题分布。
背景：按 widget.md 四步写入 feed-card.json（CardBackgroundUrl=拼接后 transfer_file URL，PrimaryColor=#8c660d）

MicroApp
风格：浅米白纸感教学手册页，深棕文字、灰绿主操作、柔和米白卡片容器，无阴影无渐变堆叠，清单可扫描。
页面结构：
  pages/index（认音手册，首屏承接）：CustomNavSpace + 标题区（认音手册 + 一句承接说明）+ 完整音符对照表（11 项纵向列表：位置标签 + 音名大字 + 唱名 + 【听音】按钮）+ 口诀卡（线上 E-G-B-D-F / 间上 F-A-C-E）+ 学习贴士 + 【开始扩展练习】主操作
  pages/quiz（扩展练习）：CustomNavSpace + 题号进度 + 题干 + CSS 五线谱高亮音符 + 2×2 选项 + 答题弹窗（对错+解析+播放）+ 结果态（得分 X/5 + 【再来一次】）
色彩：背景 #FDF7E9；文字主 #4A3B1F / 次 #6B5A38；主操作 #566E5C 白字；正确 #6B9E7A / 错误 #C97862；卡片容器 rgba(255,255,255,0.6) 无描边圆角 12px。
字体角色：标题 text-2xl medium；音名大字 metric-value；正文 body-primary；贴士 caption。
状态与导航：index 首屏【听音】点击播放单音；【开始扩展练习】navigateTo pages/quiz；quiz 答完显示得分；【再来一次】重置 quiz。useDidShow 刷新无强需求（数据来自接口）。
首屏背景关系：导航避让区、标题区与音符表属同一浅米白视觉面，不分区。
与兴趣卡共享的主题和组件：浅米白底 + 灰绿主操作 + 暖棕文字 + CSS 五线谱图形语言 + 同一套单音音频；口诀文案一致。

## 视觉交接契约
```json
{
  "surface": "both",
  "mode": "image",
  "basis": "认音教学卡主体是可点击的五线谱音符图形（CSS 绘制线与符头），谱号与背景需要真实素材支撑扁平插画风格；单音音频由服务端下发稳定 URL 播放，不属图片素材",
  "visualFocus": "卡面中部可点击的五线谱谱面：高音谱号加五条线与九个圆润灰绿音符，答题页高亮目标音符，是认音玩法的唯一可见主角",
  "assets": [
    {
      "id": "card-background",
      "role": "scene",
      "status": "ready",
      "observation": "1440x2560 竖版底图：上半为浅米白扁平五线谱插画（波浪谱线、音符、灰绿谱号），下半为低纹理暖赭渐变延展可承接面板与文字，顶部轻暗化遮罩；已目检无水印无文字无边框",
      "resourceFile": "feed/feed-card.json"
    },
    {
      "id": "treble-clef",
      "role": "subject",
      "status": "ready",
      "observation": "211x460 透明 PNG 高音谱号，柔和灰绿 566E5C，顶环回旋主干底钩俱全、可完整辨认，边缘干净无白边，细长比例约 0.46",
      "resourceFile": "opencard/src/assets/treble-clef.png"
    },
    {
      "id": "note-audio",
      "role": "subject",
      "status": "ready",
      "observation": "11 个 1.4 秒 22050Hz 单声道 WAV 单音（C4 至 F5），正弦加谐波加指数衰减包络合成的柔和钢片琴音色，无版权；已转存内部稳定存储，URL 由服务端接口下发",
      "resourceFile": "server/src/card-data/card-data.service.ts"
    }
  ],
  "states": [
    {
      "surface": "OpenCard",
      "state": "initial",
      "focalContent": "封面页副标题高音谱号入门加一句说明与开始学习按钮；进入讲解页后中部为五线谱谱面与九个可点击音符，点击弹出音名唱名弹窗并可播单音",
      "small": "小档保留副标题一句说明与按钮；讲解页谱面占主区，口诀两行紧凑，hint 一行",
      "larger": "中档谱面与音符等比舒展，说明与口诀展开，弹窗留白舒适",
      "assetIds": ["treble-clef", "note-audio"]
    },
    {
      "surface": "OpenCard",
      "state": "result",
      "focalContent": "答题页谱面高亮目标音符，选项点击后弹出对错弹窗（音名唱名位置与播放按钮）；总结页口诀回顾与再来刷题",
      "small": "小档选项两列两行紧凑排布，弹窗窄边距居中，高亮音符可读，footer 推进按钮不遮挡内容",
      "larger": "中档弹窗解析文字更完整，谱面余高由音符区接收，选项间距舒适",
      "assetIds": ["treble-clef", "note-audio"]
    },
    {
      "surface": "MicroApp",
      "state": "result",
      "focalContent": "落地页首屏认音手册：十一项音符对照列表（位置音名唱名听音按钮）加口诀卡与开始扩展练习主操作",
      "small": "列表项紧凑可扫描，口诀卡与贴士按内容自然展开",
      "larger": "大屏列表与口诀卡间距舒展，无空高首屏",
      "assetIds": ["treble-clef", "note-audio"]
    }
  ]
}
```
