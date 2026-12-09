import { Injectable } from '@nestjs/common';
import {
  NOTE_CATALOG,
  NoteCatalogEntry,
} from '../card-data/note-catalog';

export interface ManualNote {
  id: string;
  positionLabel: string;
  noteName: string;
  solfa: string;
  audioUrl: string;
}

export interface ManualPayload {
  title: string;
  desc: string;
  /** 自下而上的完整音符表（下加一线 C4 ~ 五线 F5） */
  notes: ManualNote[];
  lineMnemonic: string;
  spaceMnemonic: string;
  tips: string[];
}

export interface QuizQuestion {
  id: string;
  stepLabel: string;
  prompt: string;
  positionLabel: string;
  noteName: string;
  solfa: string;
  audioUrl: string;
  options: string[];
  correctOption: string;
  correctTitle: string;
  correctDetail: string;
  wrongTitle: string;
  wrongDetail: string;
}

export interface ExtendedQuizPayload {
  total: number;
  questions: QuizQuestion[];
}

const MANUAL_ORDER = ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'f5'];

function toManualNote(key: string): ManualNote {
  const entry = NOTE_CATALOG[key];
  if (!entry) {
    throw new Error(`unknown note key: ${key}`);
  }
  return {
    id: entry.id,
    positionLabel: entry.positionLabel,
    noteName: entry.noteName,
    solfa: entry.solfa,
    audioUrl: entry.audioUrl,
  };
}

const EXTENDED_QUIZ_DEFS: Array<{ noteKey: keyof typeof NOTE_CATALOG; options: string[] }> = [
  { noteKey: 'b4', options: ['B', 'D', 'G', 'E'] },
  { noteKey: 'f4', options: ['F', 'A', 'C', 'E'] },
  { noteKey: 'a4', options: ['A', 'C', 'E', 'G'] },
  { noteKey: 'd5', options: ['D', 'F', 'A', 'C'] },
  { noteKey: 'e5', options: ['E', 'G', 'B', 'D'] },
];

@Injectable()
export class LessonService {
  getManual(): { success: boolean; data: ManualPayload } {
    const notes = MANUAL_ORDER.map(toManualNote);
    return {
      success: true,
      data: {
        title: '认音手册',
        desc: '高音谱号从下加一线到第五线的全部音符，点「听」跟着读一遍。',
        notes,
        lineMnemonic: '线上：E G B D F',
        spaceMnemonic: '间上：F A C E',
        tips: [
          '先看符头压在哪条线上，再对照口诀找音名。',
          '先看符头落在哪个间里，间上的音从下往上数。',
          '不确定时点「听」，用耳朵帮助记忆最牢固。',
        ],
      },
    };
  }

  getExtendedQuiz(): { success: boolean; data: ExtendedQuizPayload } {
    const questions: QuizQuestion[] = EXTENDED_QUIZ_DEFS.map((def, index) => {
      const note: NoteCatalogEntry = NOTE_CATALOG[def.noteKey];
      if (!note) {
        throw new Error(`unknown note key: ${def.noteKey}`);
      }
      return {
        id: note.id,
        stepLabel: `第 ${index + 1} 题 / 共 ${EXTENDED_QUIZ_DEFS.length} 题`,
        prompt: '谱面上这个音是哪个？',
        positionLabel: note.positionLabel,
        noteName: note.noteName,
        solfa: note.solfa,
        audioUrl: note.audioUrl,
        options: def.options,
        correctOption: note.noteName,
        correctTitle: '太棒啦！',
        correctDetail: `${note.noteName} 是 ${note.solfa}，${note.positionLabel}上就是它。`,
        wrongTitle: '再看一看哦',
        wrongDetail: `${note.positionLabel}上是 ${note.solfa}（${note.noteName}），再记一遍～`,
      };
    });
    return {
      success: true,
      data: {
        total: questions.length,
        questions,
      },
    };
  }
}
