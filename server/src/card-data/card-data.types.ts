/**
 * 与 opencard/card-data/types.ts 保持同步（server 独立部署时随 CardDataModule 一起发布）。
 */

export type NoteSlot =
  | 'line1'
  | 'line2'
  | 'line3'
  | 'line4'
  | 'line5'
  | 'space1'
  | 'space2'
  | 'space3'
  | 'space4'
  | 'ledger1'
  | 'ledger2';

export interface NoteItem {
  id: string;
  slot: NoteSlot;
  positionLabel: string;
  noteName: string;
  solfa: string;
  audioUrl: string;
}

export interface CoverViewPayload {
  eyebrow: string;
  subtitle: string;
  desc: string;
  ctaLabel: string;
}

export interface LessonViewPayload {
  hint: string;
  clefLabel: string;
  lineNotes: NoteItem[];
  spaceNotes: NoteItem[];
  lineMnemonic: string;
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
  title: string;
  detail: string;
  noteName: string;
  solfa: string;
  positionLabel: string;
  audioUrl: string;
}

export interface QuizViewPayload {
  stepLabel: string;
  prompt: string;
  slot: NoteSlot;
  noteName: string;
  solfa: string;
  audioUrl: string;
  options: string[];
  correctOption: string;
  correct: QuizFeedback;
  wrong: QuizFeedback;
  modalContinueLabel: string;
  ctaNext: string;
  ctaFinish: string;
}

export interface SummaryViewPayload {
  title: string;
  lines: string[];
  tip: string;
  restartLabel: string;
}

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

export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
