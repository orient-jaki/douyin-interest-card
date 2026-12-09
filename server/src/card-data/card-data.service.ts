import { HttpException, Injectable } from '@nestjs/common';
import type {
  CardData,
  KeyboardKeyPayload,
  NoteItem,
  QuizViewPayload,
  SongItemPayload,
} from './card-data.types';
import {
  KEYBOARD_KEYS,
  LESSON_LINE_NOTE_KEYS,
  LESSON_SPACE_NOTE_KEYS,
  NOTE_CATALOG,
  SONG_CATALOG,
} from './note-catalog';

function noteOf(key: string): NoteItem {
  const entry = NOTE_CATALOG[key];
  if (!entry) {
    throw new Error(`unknown note key: ${key}`);
  }
  return {
    id: entry.id,
    slot: entry.slot,
    positionLabel: entry.positionLabel,
    noteName: entry.noteName,
    solfa: entry.solfa,
    audioUrl: entry.audioUrl,
  };
}

function buildQuiz(
  index: number,
  total: number,
  noteKey: string,
  options: string[],
): QuizViewPayload {
  const note = NOTE_CATALOG[noteKey];
  if (!note) {
    throw new Error(`unknown note key: ${noteKey}`);
  }
  const audioUrl = note.audioUrl;
  return {
    stepLabel: `第 ${index} 题 / 共 ${total} 题`,
    prompt: '谱面上这个音是哪个？',
    slot: note.slot,
    noteName: note.noteName,
    solfa: note.solfa,
    audioUrl,
    options,
    correctOption: note.noteName,
    correct: {
      title: '太棒啦！',
      detail: `${note.noteName} 是 ${note.solfa}，${note.positionLabel}上就是它。`,
      noteName: note.noteName,
      solfa: note.solfa,
      positionLabel: note.positionLabel,
      audioUrl,
    },
    wrong: {
      title: '再看一看哦',
      detail: `${note.positionLabel}上是 ${note.solfa}（${note.noteName}），再记一遍～`,
      noteName: note.noteName,
      solfa: note.solfa,
      positionLabel: note.positionLabel,
      audioUrl,
    },
    modalContinueLabel: '知道了',
    ctaNext: '下一题',
    ctaFinish: '查看总结',
  };
}

const QUIZ_TOTAL = 3;

function buildSongs(): SongItemPayload[] {
  return SONG_CATALOG.map((song) => ({
    id: song.id,
    name: song.name,
    desc: song.desc,
    phraseSize: song.phraseSize,
    notes: song.keys.map((key) => {
      const note = NOTE_CATALOG[key];
      if (!note) {
        throw new Error(`unknown note key: ${key}`);
      }
      return {
        key,
        noteName: note.noteName,
        slot: note.slot,
        audioUrl: note.audioUrl,
      };
    }),
  }));
}

function buildKeyboard(): KeyboardKeyPayload[] {
  return KEYBOARD_KEYS.map((key) => {
    const note = NOTE_CATALOG[key];
    if (!note) {
      throw new Error(`unknown note key: ${key}`);
    }
    return {
      key,
      label: note.noteName,
      solfa: note.solfa,
      audioUrl: note.audioUrl,
    };
  });
}

@Injectable()
export class CardDataService {
  /**
   * 组装 CardData payload。该接口必须保持轻量且耗时可界定。
   * 数据为固定教学配置 + 稳定音频 URL 常量，无数据库与外部调用。
   * 返回值须符合 opencard/card-data/types.ts。
   */
  async buildCardData(_openId?: string, _delegateToken?: string): Promise<CardData> {
    const cardData: CardData = {
      contractVersion: '1.0.0',
      displayMode: 'cover',
      views: {
        cover: {
          eyebrow: '零基础 · 3 分钟',
          subtitle: '高音谱号入门',
          desc: '认识高音谱号，分清线上、间上的音，看图听音边学边练。',
          ctaLabel: '开始学习',
        },
        lesson: {
          hint: '点击谱面上的音符，听一听它的声音',
          clefLabel: '高音谱号（G 谱号）',
          lineNotes: LESSON_LINE_NOTE_KEYS.map(noteOf),
          spaceNotes: LESSON_SPACE_NOTE_KEYS.map(noteOf),
          lineMnemonic: '线上：E G B D F',
          spaceMnemonic: '间上：F A C E',
          ctaLabel: '开始练习',
        },
        songPicker: {
          hint: '照着谱子，用琴键把它弹出来',
          songs: buildSongs(),
          keyboard: buildKeyboard(),
          ctaLabel: '直接去答题',
          skipLabel: '跳过弹奏',
        },
        'quiz-1': buildQuiz(1, QUIZ_TOTAL, 'g4', ['E', 'G', 'B', 'D']),
        'quiz-2': buildQuiz(2, QUIZ_TOTAL, 'c5', ['C', 'F', 'A', 'E']),
        'quiz-3': buildQuiz(3, QUIZ_TOTAL, 'e4', ['E', 'G', 'C', 'B']),
        summary: {
          title: '记住这两行口诀',
          lines: ['线上：E G B D F', '间上：F A C E'],
          tip: '多听多练，认谱就会越来越快。继续到认音手册里听全所有音符吧～',
          restartLabel: '再来刷题',
        },
      },
      meta: {
        source: 'staff-reading-lesson',
      },
    };
    return cardData;
  }

  async buildDyCardResponse(
    openId?: string,
    delegateToken?: string,
  ): Promise<{ success: boolean; data: string }> {
    try {
      const payload = await this.buildCardData(openId, delegateToken);
      return {
        success: true,
        data: JSON.stringify(payload),
      };
    } catch (error: unknown) {
      // Preserve retryable initialization failures through every response wrapper.
      // This shared fragment also runs in the closed domain: do not import an open-domain guard here.
      if (error instanceof HttpException && error.getStatus() === 503) throw error;
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      console.error('[CardData] build failed:', error);
      return {
        success: false,
        data: JSON.stringify({ error: message }),
      };
    }
  }
}
