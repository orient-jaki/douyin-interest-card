/**
 * CardData 类型定义（SSOT）。
 * 五线谱认音小课堂：封面 / 讲解 / 3 道答题 / 总结，共 6 个视图。
 * 同步 server/src/card-data/card-data.types.ts 与 buildCardData() 返回值。
 */

/** 谱面槽位：线 1-5 / 间 1-4 / 下加线区（自下而上） */
export type NoteSlot = 'line1' | 'line2' | 'line3' | 'line4' | 'line5' | 'space1' | 'space2' | 'space3' | 'space4' | 'ledger1' | 'ledger2';

export interface NoteItem {
  /** 稳定标识，如 note-e4 */
  id: string;
  /** 谱面槽位，前端按此定位符头 */
  slot: NoteSlot;
  /** 位置描述，如「第一线」 */
  positionLabel: string;
  /** 音名，如 E */
  noteName: string;
  /** 唱名，如 mi */
  solfa: string;
  /** 单音音频稳定 URL */
  audioUrl: string;
}

export interface CoverViewPayload {
  /** 顶部小字引导 */
  eyebrow: string;
  /** 副标题（不重复宿主标题） */
  subtitle: string;
  /** 一句说明 */
  desc: string;
  ctaLabel: string;
}

export interface LessonViewPayload {
  /** 提示一行 */
  hint: string;
  /** 谱号说明 */
  clefLabel: string;
  /** 线上 5 个音符（一线~五线，自下而上） */
  lineNotes: NoteItem[];
  /** 间上 4 个音符（一间~四间，自下而上） */
  spaceNotes: NoteItem[];
  /** 线上口诀 */
  lineMnemonic: string;
  /** 间上口诀 */
  spaceMnemonic: string;
  ctaLabel: string;
}

export interface SongNotePayload {
  /** 音高 key，与键盘键一致，如 c4 */
  key: string;
  /** 音名，如 C */
  noteName: string;
  /** 谱面槽位 */
  slot: NoteSlot;
  /** 单音音频稳定 URL */
  audioUrl: string;
}

export interface SongItemPayload {
  id: string;
  name: string;
  desc: string;
  /** 每屏展示的音符数 */
  phraseSize: number;
  notes: SongNotePayload[];
}

export interface KeyboardKeyPayload {
  /** 音高 key，如 c4 */
  key: string;
  /** 琴键文字，如 C */
  label: string;
  /** 唱名，如 do */
  solfa: string;
  audioUrl: string;
}

export interface SongPickerViewPayload {
  hint: string;
  songs: SongItemPayload[];
  keyboard: KeyboardKeyPayload[];
  /** 选曲页 footer：直接去答题 */
  ctaLabel: string;
  /** 弹奏页 footer：跳过弹奏 */
  skipLabel: string;
}

export interface QuizFeedback {
  /** 弹窗标题，如「太棒啦！」 */
  title: string;
  /** 解析文案 */
  detail: string;
  noteName: string;
  solfa: string;
  positionLabel: string;
  audioUrl: string;
}

export interface QuizViewPayload {
  /** 步骤标签，如「第 1 题 / 共 3 题」 */
  stepLabel: string;
  /** 题干 */
  prompt: string;
  /** 高亮谱面槽位 */
  slot: NoteSlot;
  /** 正确音名（判定与解析用） */
  noteName: string;
  solfa: string;
  audioUrl: string;
  /** 选项（含正确项） */
  options: string[];
  correctOption: string;
  correct: QuizFeedback;
  wrong: QuizFeedback;
  /** 弹窗继续文案 */
  modalContinueLabel: string;
  /** footer 推进文案（非末题） */
  ctaNext: string;
  /** footer 推进文案（末题） */
  ctaFinish: string;
}

export interface SummaryViewPayload {
  title: string;
  /** 口诀行 */
  lines: string[];
  tip: string;
  restartLabel: string;
}

/** 模板示例 views；业务共 6 个视图 */
export interface CardDataViews {
  cover: CoverViewPayload;
  lesson: LessonViewPayload;
  songPicker: SongPickerViewPayload;
  'quiz-1': QuizViewPayload;
  'quiz-2': QuizViewPayload;
  'quiz-3': QuizViewPayload;
  summary: SummaryViewPayload;
}

export interface CardData {
  contractVersion: string;
  displayMode: string;
  views: CardDataViews;
  meta?: {
    source?: string;
  };
}

/** 平台 dy_card/data 外层响应壳（固定） */
export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
