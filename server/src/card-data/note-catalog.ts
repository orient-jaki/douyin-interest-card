/**
 * 高音谱号音符目录（共享常量）。
 * 音频为 1.4 秒正弦+谐波合成单音（无版权），已转存内部稳定存储。
 * 域名 lf-aihub.douyinvod.com 属内部稳定通道，无时效参数。
 */

const AUDIO_BASE = 'https://lf-aihub.douyinvod.com/obj/developer/card_7715479740043414323_ext';

export interface NoteCatalogEntry {
  id: string;
  slot: 'line1' | 'line2' | 'line3' | 'line4' | 'line5' | 'space1' | 'space2' | 'space3' | 'space4' | 'ledger1' | 'ledger2';
  positionLabel: string;
  noteName: string;
  solfa: string;
  audioUrl: string;
}

export const NOTE_CATALOG: Record<string, NoteCatalogEntry> = {
  c4: {
    id: 'note-c4',
    slot: 'ledger1',
    positionLabel: '下加一线',
    noteName: 'C',
    solfa: 'do',
    audioUrl: `${AUDIO_BASE}/872c468076ae.wav`,
  },
  d4: {
    id: 'note-d4',
    slot: 'ledger2',
    positionLabel: '下加一间',
    noteName: 'D',
    solfa: 're',
    audioUrl: `${AUDIO_BASE}/4f6e9a051650.wav`,
  },
  e4: {
    id: 'note-e4',
    slot: 'line1',
    positionLabel: '第一线',
    noteName: 'E',
    solfa: 'mi',
    audioUrl: `${AUDIO_BASE}/2c59e7e2cef7.wav`,
  },
  f4: {
    id: 'note-f4',
    slot: 'space1',
    positionLabel: '第一间',
    noteName: 'F',
    solfa: 'fa',
    audioUrl: `${AUDIO_BASE}/9ed166808dce.wav`,
  },
  g4: {
    id: 'note-g4',
    slot: 'line2',
    positionLabel: '第二线',
    noteName: 'G',
    solfa: 'sol',
    audioUrl: `${AUDIO_BASE}/abec05bdd1f4.wav`,
  },
  a4: {
    id: 'note-a4',
    slot: 'space2',
    positionLabel: '第二间',
    noteName: 'A',
    solfa: 'la',
    audioUrl: `${AUDIO_BASE}/a28be2ee464a.wav`,
  },
  b4: {
    id: 'note-b4',
    slot: 'line3',
    positionLabel: '第三线',
    noteName: 'B',
    solfa: 'si',
    audioUrl: `${AUDIO_BASE}/20c67273e980.wav`,
  },
  c5: {
    id: 'note-c5',
    slot: 'space3',
    positionLabel: '第三间',
    noteName: 'C',
    solfa: 'do',
    audioUrl: `${AUDIO_BASE}/a1ccfb28be43.wav`,
  },
  d5: {
    id: 'note-d5',
    slot: 'line4',
    positionLabel: '第四线',
    noteName: 'D',
    solfa: 're',
    audioUrl: `${AUDIO_BASE}/a533c624fef7.wav`,
  },
  e5: {
    id: 'note-e5',
    slot: 'space4',
    positionLabel: '第四间',
    noteName: 'E',
    solfa: 'mi',
    audioUrl: `${AUDIO_BASE}/e2e027157dc7.wav`,
  },
  f5: {
    id: 'note-f5',
    slot: 'line5',
    positionLabel: '第五线',
    noteName: 'F',
    solfa: 'fa',
    audioUrl: `${AUDIO_BASE}/4d4a19bb135d.wav`,
  },
};

/** 卡内讲解页的线上音符（一线~五线，自下而上） */
export const LESSON_LINE_NOTE_KEYS = ['e4', 'g4', 'b4', 'd5', 'f5'] as const;

/** 卡内讲解页的间上音符（一间~四间，自下而上） */
export const LESSON_SPACE_NOTE_KEYS = ['f4', 'a4', 'c5', 'e5'] as const;

/** 曲谱弹奏页的琴键（C4~C5 一个八度） */
export const KEYBOARD_KEYS = ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5'] as const;

export interface SongDefinition {
  id: string;
  name: string;
  desc: string;
  /** 每屏展示的音符数 */
  phraseSize: number;
  /** 音高 key 序列，与 NOTE_CATALOG 对应 */
  keys: readonly string[];
}

/** 公版儿歌与古典旋律片段（C 大调，音域 C4~C5） */
export const SONG_CATALOG: readonly SongDefinition[] = [
  {
    id: 'song-twinkle',
    name: '小星星',
    desc: '第一段 · 14 个音',
    phraseSize: 7,
    keys: ['c4', 'c4', 'g4', 'g4', 'a4', 'a4', 'g4', 'f4', 'f4', 'e4', 'e4', 'd4', 'd4', 'c4'],
  },
  {
    id: 'song-tiger',
    name: '两只老虎',
    desc: '开头两句 · 8 个音',
    phraseSize: 8,
    keys: ['c4', 'd4', 'e4', 'c4', 'c4', 'd4', 'e4', 'c4'],
  },
  {
    id: 'song-ode',
    name: '欢乐颂',
    desc: '主题句 · 8 个音',
    phraseSize: 8,
    keys: ['e4', 'e4', 'f4', 'g4', 'g4', 'f4', 'e4', 'd4'],
  },
];
