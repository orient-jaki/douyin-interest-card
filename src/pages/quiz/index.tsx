import { Image, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { Network } from '@/network'
import { Button } from '@open-dy/vibecoding-sdk-taro/ui/button'

const CLEF_ICON_URL =
  'https://lf-aihub.douyinpic.com/obj/developer/card_7715479740043414323_ext/382c922fc10a.png'

interface QuizQuestion {
  id: string
  stepLabel: string
  prompt: string
  positionLabel: string
  noteName: string
  solfa: string
  audioUrl: string
  options: string[]
  correctOption: string
  correctTitle: string
  correctDetail: string
  wrongTitle: string
  wrongDetail: string
}

interface QuizPayload {
  total: number
  questions: QuizQuestion[]
}

interface QuizResponse {
  success: boolean
  data: QuizPayload
}

interface AnswerRecord {
  option: string
  correct: boolean
}

type Phase = 'loading' | 'ready' | 'error' | 'finished'

const SLOT_TOP: Record<string, string> = {
  line1: '0%',
  line2: '25%',
  line3: '50%',
  line4: '75%',
  line5: '100%',
  space1: '12.5%',
  space2: '37.5%',
  space3: '62.5%',
  space4: '87.5%',
  ledger1: '-25%',
  ledger2: '-12.5%',
}

/** 位置描述 → 谱面槽位 */
const POSITION_TO_SLOT: Record<string, string> = {
  下加一线: 'ledger1',
  下加一间: 'ledger2',
  第一线: 'line1',
  第一间: 'space1',
  第二线: 'line2',
  第二间: 'space2',
  第三线: 'line3',
  第三间: 'space3',
  第四线: 'line4',
  第四间: 'space4',
  第五线: 'line5',
}

function StaffBoard({ positionLabel }: { positionLabel: string }) {
  const [clefFailed, setClefFailed] = useState(false)
  const slot = POSITION_TO_SLOT[positionLabel] ?? 'space1'
  return (
    <View className="relative mt-3 w-full" style={{ height: 112 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={i}
          className="absolute left-0 right-0"
          style={{ top: `${i * 25}%`, height: 1, backgroundColor: 'rgba(90,74,42,0.55)' }}
        />
      ))}
      {clefFailed ? (
        <View
          className="absolute left-0 rounded-sm bg-[#566E5C]/40"
          style={{ top: '50%', height: '124%', width: 18, transform: 'translateY(-50%)' }}
        />
      ) : (
        <Image
          src={CLEF_ICON_URL}
          mode="aspectFit"
          className="absolute left-0"
          style={{ top: '50%', width: 64, height: 140, transform: 'translateY(-50%)' }}
          onError={() => {
            console.error('[quiz-clef] image load failed', { src: CLEF_ICON_URL })
            setClefFailed(true)
          }}
        />
      )}
      <View
        ariaLabel={`谱面上的音，${positionLabel}位置`}
        className="absolute flex items-center justify-center"
        style={{ left: '58%', top: SLOT_TOP[slot], width: 44, height: 44, transform: 'translate(-50%,-50%)' }}
      >
        <View
          style={{
            width: 16,
            height: 11,
            borderRadius: 999,
            backgroundColor: '#C99A3A',
            transform: 'rotate(-16deg)',
          }}
        />
        <View
          className="absolute"
          style={{ left: '50%', top: 8, width: 2, height: 15, marginLeft: 5, backgroundColor: '#C99A3A', borderRadius: 1 }}
        />
      </View>
    </View>
  )
}

export default function QuizPage() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [payload, setPayload] = useState<QuizPayload | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [audioError, setAudioError] = useState(false)
  const audioRef = useRef<Taro.InnerAudioContext | null>(null)

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.destroy()
        } catch (error) {
          console.warn('[quiz-audio] destroy failed', error)
        }
        audioRef.current = null
      }
    }
  }, [])

  const loadQuiz = useCallback(() => {
    setPhase('loading')
    Network.request({
      url: '/api/lesson/quiz',
      method: 'GET',
    })
      .then((res) => {
        const body = res?.data as QuizResponse | null
        if (!body?.success || !body.data || body.data.questions.length === 0) {
          setPhase('error')
          return
        }
        setPayload(body.data)
        setCurrentIndex(0)
        setAnswers([])
        setPhase('ready')
      })
      .catch((error) => {
        console.error('[quiz] load failed', error)
        setPhase('error')
      })
  }, [])

  useDidShow(() => {
    loadQuiz()
  })

  const playAudio = useCallback((url: string) => {
    if (!url) {
      return
    }
    try {
      setAudioError(false)
      if (!audioRef.current) {
        const ctx = Taro.createInnerAudioContext()
        ctx.obeyMuteSwitch = true
        ctx.volume = 1
        ctx.onError((res) => {
          console.error('[quiz-audio] play failed', { src: url, res })
          setAudioError(true)
        })
        audioRef.current = ctx
      }
      const ctx = audioRef.current
      if (!ctx) {
        return
      }
      ctx.stop()
      ctx.src = url
      ctx.play()
    } catch (error) {
      console.error('[quiz-audio] play exception', error)
      setAudioError(true)
    }
  }, [])

  const currentQuestion = payload?.questions[currentIndex] ?? null
  const currentAnswer = answers[currentIndex] ?? null

  const handleOptionTap = useCallback(
    (option: string) => {
      if (!currentQuestion || currentAnswer) {
        return
      }
      setAnswers((prev) => {
        const next = [...prev]
        next[currentIndex] = {
          option,
          correct: option === currentQuestion.correctOption,
        }
        return next
      })
    },
    [currentAnswer, currentIndex, currentQuestion],
  )

  const goNext = useCallback(() => {
    if (!payload) {
      return
    }
    if (currentIndex + 1 >= payload.total) {
      setPhase('finished')
      return
    }
    setCurrentIndex((index) => index + 1)
  }, [currentIndex, payload])

  const restart = useCallback(() => {
    setAnswers([])
    setCurrentIndex(0)
    setPhase(payload ? 'ready' : 'loading')
  }, [payload])

  const correctCount = answers.filter((item) => item?.correct).length

  return (
    <View className="flex min-h-screen flex-col bg-[#FDF7E9]">
      <CustomNavSpace />
      <View className="flex flex-1 flex-col px-4 pb-10 pt-4">
        <Text className="block text-2xl font-semibold leading-8 text-[#4A3B1F]">
          扩展练习
        </Text>
        <Text className="mt-1 block text-sm leading-5 text-[#6B5A38]">
          换一批音符位置练一练，看看能不能一眼认出。
        </Text>

        {phase === 'loading' ? (
          <Text className="mt-10 block text-center text-sm text-[#8A7548]">
            正在准备题目～
          </Text>
        ) : null}

        {phase === 'error' ? (
          <View className="mt-10 flex flex-col items-center gap-3">
            <Text className="block text-sm text-[#8A7548]">题目加载失败了</Text>
            <Button className="rounded-full bg-[#566E5C] px-4 py-2" onClick={loadQuiz}>
              <Text className="text-sm text-[#FDF7E9]">重新加载</Text>
            </Button>
          </View>
        ) : null}

        {phase === 'ready' && currentQuestion ? (
          <View className="flex flex-col">
            <View className="mt-4 flex flex-row items-center justify-between">
              <Text className="block text-xs text-[#8A7548]">{currentQuestion.stepLabel}</Text>
              <Text className="block text-xs text-[#8A7548]">{`答对 ${correctCount} 题`}</Text>
            </View>

            <View className="mt-3 flex flex-col rounded-2xl bg-white/70 p-4">
              <Text className="block text-sm font-medium text-[#4A3B1F]">
                {currentQuestion.prompt}
              </Text>
              <StaffBoard positionLabel={currentQuestion.positionLabel} />
            </View>

            {!currentAnswer ? (
              <View className="mt-4 flex flex-wrap gap-3">
                {currentQuestion.options.map((option) => (
                  <View
                    key={option}
                    className="flex w-[47%] items-center justify-center rounded-xl border border-[#8A7548]/30 bg-white/70 py-3"
                    ariaLabel={`选项 ${option}`}
                    onClick={() => handleOptionTap(option)}
                  >
                    <Text className="text-base font-medium text-[#4A3B1F]">{option}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View className="mt-4 flex flex-col rounded-2xl bg-[#566E5C]/10 p-4">
                <Text
                  className={`block text-base font-semibold ${
                    currentAnswer.correct ? 'text-[#5F9269]' : 'text-[#C97862]'
                  }`}
                >
                  {currentAnswer.correct
                    ? currentQuestion.correctTitle
                    : currentQuestion.wrongTitle}
                </Text>
                <Text className="mt-1 block text-sm leading-6 text-[#6B5A38]">
                  {currentAnswer.correct
                    ? currentQuestion.correctDetail
                    : currentQuestion.wrongDetail}
                </Text>
                <View className="mt-3 flex flex-row gap-3">
                  <View
                    className="flex items-center justify-center rounded-full border border-[#566E5C] px-4 py-1"
                    ariaLabel="听一听这个音"
                    onClick={() => playAudio(currentQuestion.audioUrl)}
                  >
                    <Text className="text-xs font-medium text-[#566E5C]">听一听</Text>
                  </View>
                  <View
                    className="flex items-center justify-center rounded-full bg-[#566E5C] px-4 py-1"
                    ariaLabel="下一题"
                    onClick={goNext}
                  >
                    <Text className="text-xs font-medium text-[#FDF7E9]">
                      {currentIndex + 1 >= (payload?.total ?? 0) ? '查看成绩' : '下一题'}
                    </Text>
                  </View>
                </View>
                {audioError ? (
                  <Text className="mt-2 block text-xs text-[#C97862]">
                    刚才播放失败了，请再点一次试试
                  </Text>
                ) : null}
              </View>
            )}
          </View>
        ) : null}

        {phase === 'finished' && payload ? (
          <View className="mt-8 flex flex-col items-center gap-3 rounded-2xl bg-white/70 p-6">
            <Text className="block text-lg font-semibold text-[#4A3B1F]">
              {`答对 ${correctCount} / ${payload.total} 题`}
            </Text>
            <Text className="block text-sm leading-6 text-[#6B5A38]">
              {correctCount === payload.total
                ? '全部答对，线上线下的音都认得很稳，继续保持！'
                : '错的那几个音再回手册听一听，很快就能记住。'}
            </Text>
            <Button
              className="mt-2 w-full rounded-xl bg-[#566E5C] py-3"
              ariaLabel="再来一次"
              onClick={restart}
            >
              <Text className="text-base font-medium text-[#FDF7E9]">再来一次</Text>
            </Button>
          </View>
        ) : null}
      </View>
    </View>
  )
}
