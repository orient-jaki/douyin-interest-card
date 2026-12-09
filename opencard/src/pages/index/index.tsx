import { useCallback, useEffect, useRef, useState } from "react";
import { Image, Text, View } from "@tarojs/components";
import { useCardTaro, useLoad } from "@tarojs/taro";
import {
  extractOpenCardLoadData,
  resolveCardData,
  type CardData,
  type KeyboardKeyPayload,
  type NoteItem,
  type OpenCardLoadData,
  type QuizViewPayload,
  type SongItemPayload,
} from "@/services/card-data";
import { CLEF_ICON_URL } from "@/services/lesson-assets";
import "./index.css";

type PageKey =
  | "cover"
  | "lesson"
  | "song-select"
  | "song-play"
  | "quiz-1"
  | "quiz-2"
  | "quiz-3"
  | "summary";

type ModalState =
  | { kind: "note"; note: NoteItem }
  | { kind: "quiz"; question: QuizViewPayload; isCorrect: boolean }
  | null;

type SongFeedbackKind = "idle" | "correct" | "wrong" | "done";

interface InnerAudioLike {
  src: string;
  obeyMuteSwitch: boolean;
  volume: number;
  play(): void;
  stop(): void;
  destroy(): void;
  onError(cb: (res: unknown) => void): void;
}

const QUIZ_KEYS = ["quiz-1", "quiz-2", "quiz-3"] as const;

/** 谱面槽位 → 五线区域内的垂直百分比（0% 为第五线，100% 为第一线，下加线继续向下延伸） */
const SLOT_TOP: Record<string, string> = {
  line5: "0%",
  space4: "12.5%",
  line4: "25%",
  space3: "37.5%",
  line3: "50%",
  space2: "62.5%",
  line2: "75%",
  space1: "87.5%",
  line1: "100%",
  ledger2: "112.5%",
  ledger1: "125%",
};

/** 讲解页 9 个音符的水平位置（音高自下而上排列，避开谱号区域） */
const LESSON_NOTE_LEFT = [27, 35.5, 44, 52.5, 61, 69.5, 78, 86.5, 95];

function PrimaryCta({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <View className="widget-primary-cta" ariaLabel={label} onClick={onClick}>
      <Text className="widget-primary-cta-text">{label}</Text>
    </View>
  );
}

function StaffLines() {
  return (
    <View className="staff-lines-tracks">
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} className="staff-line" style={{ top: `${i * 25}%` }} />
      ))}
    </View>
  );
}

function NoteGlyph({ highlighted }: { highlighted?: boolean }) {
  return (
    <View className={highlighted ? "staff-note-glyph is-highlight" : "staff-note-glyph"}>
      <View className={highlighted ? "staff-note-head is-highlight" : "staff-note-head"} />
      <View className={highlighted ? "staff-note-stem is-highlight" : "staff-note-stem"} />
    </View>
  );
}

function SongNoteGlyph({
  variant,
  ledger,
}: {
  variant: "pending" | "current" | "done";
  ledger?: boolean;
}) {
  const headClass = `song-note-head is-${variant}`;
  const stemClass = `song-note-stem is-${variant}`;
  return (
    <View className="song-note-glyph">
      {ledger ? <View className="song-ledger-line" /> : null}
      <View className={headClass} />
      <View className={stemClass} />
    </View>
  );
}

export default function IndexPage() {
  const taroRef = useRef<openCardTaro>();
  const mountedRef = useRef(true);
  const bootstrappedRef = useRef(false);
  const audioRef = useRef<InnerAudioLike | null>(null);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadDataRef = useRef<OpenCardLoadData>();
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [page, setPage] = useState<PageKey>("cover");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<ModalState>(null);
  const [audioError, setAudioError] = useState(false);
  const [clefFailed, setClefFailed] = useState(false);
  const [activeSongId, setActiveSongId] = useState("");
  const [songNoteIndex, setSongNoteIndex] = useState(0);
  const [songFeedback, setSongFeedback] = useState<SongFeedbackKind>("idle");
  const [wrongKey, setWrongKey] = useState("");

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      if (audioRef.current) {
        try {
          audioRef.current.destroy();
        } catch (error) {
          console.warn("[note-audio] destroy failed", error);
        }
        audioRef.current = null;
      }
    };
  }, []);

  const bootstrapCardData = useCallback(async () => {
    const taro = taroRef.current;
    if (!taro) {
      return;
    }
    const data = await resolveCardData(taro, loadDataRef.current);
    if (!mountedRef.current) {
      return;
    }
    setCardData(data ?? null);
  }, []);

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) {
      return;
    }
    bootstrappedRef.current = true;
    void bootstrapCardData();
  }, [bootstrapCardData]);

  useLoad((...args: unknown[]) => {
    const query = args[0] as Record<string, unknown> | undefined;
    const data = args[1] as OpenCardLoadData | undefined;
    loadDataRef.current = extractOpenCardLoadData(query, data);
    tryBootstrapCardData();
  });

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryBootstrapCardData();
  });

  const playNote = useCallback((url: string) => {
    const taro = taroRef.current;
    if (!taro || !url) {
      return;
    }
    setAudioError(false);
    try {
      if (!audioRef.current) {
        const ctx = taro.createInnerAudioContext() as unknown as InnerAudioLike;
        ctx.obeyMuteSwitch = true;
        ctx.volume = 1;
        ctx.onError((res: unknown) => {
          console.error("[note-audio] play failed", { src: url, res });
          if (mountedRef.current) {
            setAudioError(true);
          }
        });
        audioRef.current = ctx;
      }
      const ctx = audioRef.current;
      ctx.stop();
      ctx.src = url;
      ctx.play();
    } catch (error) {
      console.error("[note-audio] play exception", error);
      setAudioError(true);
    }
  }, []);

  const openNoteModal = useCallback((note: NoteItem) => {
    setModal({ kind: "note", note });
  }, []);

  const handleOptionTap = useCallback(
    (key: PageKey, question: QuizViewPayload, option: string) => {
      if (answered[key]) {
        return;
      }
      setSelected((prev) => ({ ...prev, [key]: option }));
      setModal({
        kind: "quiz",
        question,
        isCorrect: option === question.correctOption,
      });
    },
    [answered],
  );

  const closeModal = useCallback(() => {
    setModal((current) => {
      if (current?.kind === "quiz") {
        setAnswered((prev) => ({ ...prev, [page]: true }));
      }
      return null;
    });
  }, [page]);

  const goNextQuiz = useCallback(() => {
    setPage((current) => {
      if (current === "quiz-1") return "quiz-2";
      if (current === "quiz-2") return "quiz-3";
      return "summary";
    });
  }, []);

  const restartQuiz = useCallback(() => {
    setSelected({});
    setAnswered({});
    setModal(null);
    setPage("quiz-1");
  }, []);

  const views = cardData?.views;
  const songPicker = views?.songPicker;
  const activeSong: SongItemPayload | undefined = songPicker?.songs.find(
    (song) => song.id === activeSongId,
  );
  const activeQuizKey = QUIZ_KEYS.includes(page as (typeof QUIZ_KEYS)[number])
    ? (page as (typeof QUIZ_KEYS)[number])
    : null;
  const activeQuiz = activeQuizKey ? views?.[activeQuizKey] : null;

  const songTotal = activeSong?.notes.length ?? 0;
  const songFinished = Boolean(activeSong) && songNoteIndex >= songTotal;
  const phraseSize = activeSong?.phraseSize ?? 8;
  /** 弹完后仍停在最后一句，完整展示已弹音符 */
  const phraseAnchor = Math.min(songNoteIndex, Math.max(songTotal - 1, 0));
  const phraseStart = Math.floor(phraseAnchor / phraseSize) * phraseSize;
  const phraseNotes = activeSong
    ? activeSong.notes.slice(phraseStart, phraseStart + phraseSize)
    : [];
  const phraseLocalIndex = songNoteIndex - phraseStart;
  const currentSongNote = activeSong?.notes[songNoteIndex];

  const startSong = useCallback((song: SongItemPayload) => {
    setActiveSongId(song.id);
    setSongNoteIndex(0);
    setSongFeedback("idle");
    setWrongKey("");
    setPage("song-play");
  }, []);

  const backToSongSelect = useCallback(() => {
    setSongNoteIndex(0);
    setSongFeedback("idle");
    setWrongKey("");
    setPage("song-select");
  }, []);

  const handleKeyTap = useCallback(
    (key: KeyboardKeyPayload) => {
      playNote(key.audioUrl);
      if (!activeSong || songFinished) {
        return;
      }
      if (key.key === currentSongNote?.key) {
        const nextIndex = songNoteIndex + 1;
        setSongNoteIndex(nextIndex);
        setSongFeedback(nextIndex >= activeSong.notes.length ? "done" : "correct");
        return;
      }
      setSongFeedback("wrong");
      setWrongKey(key.key);
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
      }
      wrongTimerRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setWrongKey("");
        }
      }, 450);
    },
    [activeSong, currentSongNote, playNote, songFinished, songNoteIndex],
  );

  const renderHeader = () => {
    if (
      page === "cover" ||
      page === "summary" ||
      page === "lesson" ||
      (page !== "song-select" && page !== "song-play" && !activeQuiz)
    ) {
      return null;
    }
    if (page === "song-select") {
      return (
        <View className="widget-header">
          <View className="header-row">
            <Text className="header-step">{"选一首小曲"}</Text>
          </View>
        </View>
      );
    }
    if (page === "song-play" && activeSong) {
      return (
        <View className="widget-header">
          <View className="header-row">
            <Text className="header-step">
              {`${activeSong.name} · ${Math.min(songNoteIndex, songTotal)}/${songTotal}`}
            </Text>
            <View
              className="header-action"
              ariaLabel="换一首曲子"
              onClick={backToSongSelect}
            >
              <Text className="header-action-text">换一首</Text>
            </View>
          </View>
        </View>
      );
    }
    if (activeQuiz) {
      return (
        <View className="widget-header">
          <View className="header-row">
            <Text className="header-step">{activeQuiz.stepLabel}</Text>
          </View>
        </View>
      );
    }
    return null;
  };

  const renderSongNote = (note: SongItemPayload["notes"][number], index: number) => {
    const left =
      phraseNotes.length > 1
        ? 24 + (index / (phraseNotes.length - 1)) * 72
        : 60;
    const variant =
      index < phraseLocalIndex
        ? "done"
        : index === phraseLocalIndex
          ? "current"
          : "pending";
    const ledger = note.slot === "ledger1";
    return (
      <View
        key={`${note.key}-${phraseStart + index}`}
        className="staff-note song-staff-note"
        ariaLabel={`第 ${phraseStart + index + 1} 个音`}
        style={{ left: `${left}%`, top: SLOT_TOP[note.slot] }}
      >
        <SongNoteGlyph variant={variant} ledger={ledger} />
      </View>
    );
  };

  const renderBody = () => {
    if (!cardData || !views) {
      return <Text className="widget-state-message">正在加载卡片内容～</Text>;
    }
    if (page === "cover") {
      const cover = views.cover;
      return (
        <View className="page page-cover">
          <Text className="cover-eyebrow">{cover.eyebrow}</Text>
          <Text className="cover-subtitle">{cover.subtitle}</Text>
          <Text className="cover-desc">{cover.desc}</Text>
        </View>
      );
    }
    if (page === "lesson") {
      const lesson = views.lesson;
      const allNotes = [...lesson.lineNotes, ...lesson.spaceNotes];
      return (
        <View className="page page-lesson">
          <Text className="lesson-hint">{lesson.hint}</Text>
          <View className="staff-zone">
            <View className="staff-lines">
              <StaffLines />
              {clefFailed ? (
                <View className="staff-clef staff-clef-fallback" ariaLabel="高音谱号" />
              ) : (
                <Image
                  className="staff-clef"
                  src={CLEF_ICON_URL}
                  mode="aspectFit"
                  ariaLabel={lesson.clefLabel}
                  onError={() => {
                    console.error("[staff-clef] image load failed", { src: CLEF_ICON_URL });
                    setClefFailed(true);
                  }}
                />
              )}
              {allNotes.map((note, index) => (
                <View
                  key={note.id}
                  className="staff-note"
                  ariaLabel={`${note.positionLabel}上的音 ${note.noteName}`}
                  style={{ left: `${LESSON_NOTE_LEFT[index]}%`, top: SLOT_TOP[note.slot] }}
                  onClick={() => openNoteModal(note)}
                >
                  <NoteGlyph />
                </View>
              ))}
            </View>
          </View>
          <View className="lesson-mnemonic">
            <Text className="mnemonic-line">{lesson.lineMnemonic}</Text>
            <Text className="mnemonic-line">{lesson.spaceMnemonic}</Text>
          </View>
        </View>
      );
    }
    if (page === "song-select") {
      if (!songPicker) {
        return <Text className="widget-state-message">正在加载曲目～</Text>;
      }
      return (
        <View className="page page-song-select">
          <Text className="song-hint">{songPicker.hint}</Text>
          <View className="song-list">
            {songPicker.songs.map((song) => (
              <View
                key={song.id}
                className="song-item"
                ariaLabel={`选择${song.name}`}
                onClick={() => startSong(song)}
              >
                <View className="song-item-main">
                  <Text className="song-item-name">{song.name}</Text>
                  <Text className="song-item-desc">{song.desc}</Text>
                </View>
                <Text className="song-item-go">›</Text>
              </View>
            ))}
          </View>
          <View className="song-tip">
            <Text className="song-tip-text">
              {"先点琴键听一听，再照着谱子的高低找音；弹对会自动跳到下一个音。"}
            </Text>
          </View>
        </View>
      );
    }
    if (page === "song-play") {
      if (!activeSong || !songPicker) {
        return <Text className="widget-state-message">正在加载曲目～</Text>;
      }
      const feedbackText =
        songFeedback === "done"
          ? "弹完啦，真棒！"
          : songFeedback === "correct"
            ? "音对啦，继续～"
            : songFeedback === "wrong"
              ? "再听一听，看看谱子上的位置"
              : "照着谱子，按顺序点琴键";
      const feedbackClass =
        songFeedback === "done"
          ? "song-feedback is-done"
          : songFeedback === "wrong"
            ? "song-feedback is-wrong"
            : songFeedback === "correct"
              ? "song-feedback is-correct"
              : "song-feedback";
      return (
        <View className="page page-song-play">
          <Text className="song-hint">{activeSong.desc}</Text>
          <View className="staff-zone staff-zone--song">
            <View className="staff-lines staff-lines--song">
              <StaffLines />
              {clefFailed ? (
                <View className="staff-clef staff-clef--song staff-clef-fallback" ariaLabel="高音谱号" />
              ) : (
                <Image
                  className="staff-clef staff-clef--song"
                  src={CLEF_ICON_URL}
                  mode="aspectFit"
                  ariaLabel="高音谱号"
                  onError={() => {
                    console.error("[staff-clef] image load failed", { src: CLEF_ICON_URL });
                    setClefFailed(true);
                  }}
                />
              )}
              {phraseNotes.map((note, index) => renderSongNote(note, index))}
            </View>
          </View>
          <View className="song-keyboard">
            {songPicker.keyboard.map((key) => (
              <View
                key={key.key}
                className={wrongKey === key.key ? "song-key is-wrong" : "song-key"}
                ariaLabel={`琴键 ${key.label} ${key.solfa}`}
                onClick={() => handleKeyTap(key)}
              >
                <Text className="song-key-label">{key.label}</Text>
                <Text className="song-key-solfa">{key.solfa}</Text>
              </View>
            ))}
          </View>
          <Text className={feedbackClass}>{feedbackText}</Text>
          {audioError ? <Text className="modal-audio-error">播放失败，请重试</Text> : null}
        </View>
      );
    }
    if (activeQuizKey && activeQuiz) {
      const quizKey = activeQuizKey;
      return (
        <View className="page page-quiz">
          <Text className="quiz-prompt">{activeQuiz.prompt}</Text>
          <View className="staff-zone staff-zone--quiz">
            <View className="staff-lines">
              <StaffLines />
              {clefFailed ? (
                <View className="staff-clef staff-clef-fallback" ariaLabel="高音谱号" />
              ) : (
                <Image
                  className="staff-clef"
                  src={CLEF_ICON_URL}
                  mode="aspectFit"
                  ariaLabel="高音谱号"
                  onError={() => {
                    console.error("[staff-clef] image load failed", { src: CLEF_ICON_URL });
                    setClefFailed(true);
                  }}
                />
              )}
              <View
                className="staff-note staff-note--highlight"
                ariaLabel={`谱面上的音，位于${activeQuiz.noteName}对应的谱面位置`}
                style={{ left: "58%", top: SLOT_TOP[activeQuiz.slot] }}
              >
                <NoteGlyph highlighted />
              </View>
            </View>
          </View>
          <View className="quiz-options">
            {activeQuiz.options.map((option) => {
              const optionState =
                selected[quizKey] === option ? "quiz-option is-selected" : "quiz-option";
              return (
                <View
                  key={option}
                  className={optionState}
                  ariaLabel={`选项 ${option}`}
                  onClick={() => handleOptionTap(quizKey, activeQuiz, option)}
                >
                  <Text className="quiz-option-text">{option}</Text>
                </View>
              );
            })}
          </View>
        </View>
      );
    }
    if (page === "summary") {
      const summary = views.summary;
      return (
        <View className="page page-summary">
          <Text className="summary-title">{summary.title}</Text>
          <View className="summary-lines">
            {summary.lines.map((line) => (
              <Text key={line} className="summary-line">
                {line}
              </Text>
            ))}
          </View>
          <Text className="summary-tip">{summary.tip}</Text>
        </View>
      );
    }
    return <Text className="widget-state-message">正在加载卡片内容～</Text>;
  };

  const renderFooter = () => {
    if (!cardData || !views) {
      return null;
    }
    if (page === "cover") {
      return (
        <PrimaryCta
          label={views.cover.ctaLabel}
          onClick={() => setPage("lesson")}
        />
      );
    }
    if (page === "lesson") {
      return (
        <PrimaryCta label={views.lesson.ctaLabel} onClick={() => setPage("song-select")} />
      );
    }
    if (page === "song-select" && songPicker) {
      return (
        <PrimaryCta label={songPicker.ctaLabel} onClick={() => setPage("quiz-1")} />
      );
    }
    if (page === "song-play" && activeSong && songPicker) {
      const label = songFinished ? songPicker.ctaLabel : songPicker.skipLabel;
      return <PrimaryCta label={label} onClick={() => setPage("quiz-1")} />;
    }
    if (activeQuizKey && answered[activeQuizKey]) {
      const label = activeQuizKey === "quiz-3" ? activeQuiz?.ctaFinish ?? "查看总结" : activeQuiz?.ctaNext ?? "下一题";
      return <PrimaryCta label={label} onClick={goNextQuiz} />;
    }
    if (page === "summary") {
      return <PrimaryCta label={views.summary.restartLabel} onClick={restartQuiz} />;
    }
    return null;
  };

  const renderModal = () => {
    if (!modal) {
      return null;
    }
    const audioUrl = modal.kind === "note" ? modal.note.audioUrl : modal.question.audioUrl;
    const modalTitle =
      modal.kind === "note"
        ? `${modal.note.noteName} · ${modal.note.solfa}`
        : modal.isCorrect
          ? modal.question.correct.title
          : modal.question.wrong.title;
    const modalDetail =
      modal.kind === "note"
        ? `${modal.note.positionLabel}上的音`
        : modal.isCorrect
          ? modal.question.correct.detail
          : modal.question.wrong.detail;
    const titleClass =
      modal.kind === "quiz"
        ? modal.isCorrect
          ? "modal-title is-correct"
          : "modal-title is-wrong"
        : "modal-title is-note";
    return (
      <View
        className="card-modal-mask"
        onClickCatch={(event) => {
          event.stopPropagation();
          closeModal();
        }}
      >
        <View
          className="card-modal"
          onClickCatch={(event) => {
            event.stopPropagation();
          }}
        >
          <Text className={titleClass}>{modalTitle}</Text>
          <Text className="modal-detail">{modalDetail}</Text>
          <View
            className="modal-audio-btn"
            ariaLabel="播放这个音"
            onClick={() => playNote(audioUrl)}
          >
            <Text className="modal-audio-btn-text">播放这个音</Text>
          </View>
          {audioError ? <Text className="modal-audio-error">播放失败，请重试</Text> : null}
          <View
            className="modal-confirm"
            ariaLabel="知道了"
            onClick={closeModal}
          >
            <Text className="modal-confirm-text">知道了</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="widget-root">
      {renderHeader()}
      <View className="widget-body widget-adaptive" __lynx_timing_flag="__lynx_timing_actual_fmp">
        {renderBody()}
      </View>
      {renderFooter() ? (
        <View className="widget-footer">{renderFooter()}</View>
      ) : null}
      {renderModal()}
    </View>
  );
}
