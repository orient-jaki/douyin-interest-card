import { Image, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { Network } from '@/network'
import { Button } from '@open-dy/vibecoding-sdk-taro/ui/button'

const CLEF_ICON_URL =
  'https://lf-aihub.douyinpic.com/obj/developer/card_7715479740043414323_ext/382c922fc10a.png'

interface ManualNote {
  id: string
  positionLabel: string
  noteName: string
  solfa: string
  audioUrl: string
}

interface ManualPayload {
  title: string
  desc: string
  notes: ManualNote[]
  lineMnemonic: string
  spaceMnemonic: string
  tips: string[]
}

interface ManualResponse {
  success: boolean
  data: ManualPayload
}

type Phase = 'loading' | 'ready' | 'error'

export default function ManualPage() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [payload, setPayload] = useState<ManualPayload | null>(null)
  const [playingId, setPlayingId] = useState('')
  const [audioError, setAudioError] = useState(false)
  const [clefFailed, setClefFailed] = useState(false)
  const audioRef = useRef<Taro.InnerAudioContext | null>(null)

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.destroy()
        } catch (error) {
          console.warn('[manual-audio] destroy failed', error)
        }
        audioRef.current = null
      }
    }
  }, [])

  const loadManual = useCallback(() => {
    setPhase('loading')
    Network.request({
      url: '/api/lesson/manual',
      method: 'GET',
    })
      .then((res) => {
        const body = res?.data as ManualResponse | null
        if (!body?.success || !body.data) {
          setPhase('error')
          return
        }
        setPayload(body.data)
        setPhase('ready')
      })
      .catch((error) => {
        console.error('[manual] load failed', error)
        setPhase('error')
      })
  }, [])

  useDidShow(() => {
    loadManual()
  })

  const playNote = useCallback((note: ManualNote) => {
    try {
      setAudioError(false)
      if (!audioRef.current) {
        const ctx = Taro.createInnerAudioContext()
        ctx.obeyMuteSwitch = true
        ctx.volume = 1
        ctx.onError((res) => {
          console.error('[manual-audio] play failed', { src: note.audioUrl, res })
          setAudioError(true)
        })
        audioRef.current = ctx
      }
      const ctx = audioRef.current
      if (!ctx) {
        return
      }
      ctx.stop()
      ctx.src = note.audioUrl
      ctx.play()
      setPlayingId(note.id)
    } catch (error) {
      console.error('[manual-audio] play exception', error)
      setAudioError(true)
    }
  }, [])

  const goQuiz = useCallback(() => {
    Taro.navigateTo({ url: '/pages/quiz/index' })
  }, [])

  return (
    <View className="flex min-h-screen flex-col bg-[#FDF7E9]">
      <CustomNavSpace />
      <View className="flex flex-1 flex-col px-4 pb-10 pt-4">
        <View className="flex flex-row items-center gap-2">
          {clefFailed ? (
            <View className="h-8 w-4 rounded-sm bg-[#566E5C]/40" />
          ) : (
            <Image
              src={CLEF_ICON_URL}
              mode="aspectFit"
              className="h-8 w-4"
              onError={() => {
                console.error('[manual-clef] image load failed', { src: CLEF_ICON_URL })
                setClefFailed(true)
              }}
            />
          )}
          <Text className="block text-2xl font-semibold leading-8 text-[#4A3B1F]">
            认音手册
          </Text>
        </View>
        <Text className="mt-1 block text-sm leading-5 text-[#6B5A38]">
          {payload?.desc ?? '高音谱号从下加一线到第五线的全部音符，点「听一听」跟着读。'}
        </Text>

        {phase === 'loading' ? (
          <Text className="mt-10 block text-center text-sm text-[#8A7548]">
            正在加载手册内容～
          </Text>
        ) : null}

        {phase === 'error' ? (
          <View className="mt-10 flex flex-col items-center gap-3">
            <Text className="block text-sm text-[#8A7548]">手册加载失败了</Text>
            <Button className="rounded-full bg-[#566E5C] px-4 py-2 text-[#FDF7E9]" onClick={loadManual}>
              <Text className="text-sm text-[#FDF7E9]">重新加载</Text>
            </Button>
          </View>
        ) : null}

        {phase === 'ready' && payload ? (
          <View className="flex flex-col">
            <View className="mt-4 flex flex-row gap-3">
              <View className="flex flex-1 flex-col rounded-xl bg-white/70 p-3">
                <Text className="block text-xs text-[#8A7548]">线上口诀</Text>
                <Text className="mt-1 block text-base font-medium leading-6 text-[#4A3B1F]">
                  {payload.lineMnemonic}
                </Text>
              </View>
              <View className="flex flex-1 flex-col rounded-xl bg-white/70 p-3">
                <Text className="block text-xs text-[#8A7548]">间上口诀</Text>
                <Text className="mt-1 block text-base font-medium leading-6 text-[#4A3B1F]">
                  {payload.spaceMnemonic}
                </Text>
              </View>
            </View>

            <Text className="mt-5 block text-base font-medium text-[#4A3B1F]">
              完整音符表
            </Text>
            <View className="mt-2 flex flex-col gap-2">
              {payload.notes.map((note) => {
                const listenLabel = playingId === note.id ? '播放中…' : '听一听'
                return (
                  <View
                    key={note.id}
                    className="flex flex-row items-center justify-between rounded-xl bg-white/70 px-4 py-3"
                  >
                    <View className="flex flex-col">
                      <Text className="block text-xs text-[#8A7548]">{note.positionLabel}</Text>
                      <View className="flex flex-row items-baseline gap-1">
                        <Text className="text-lg font-semibold leading-7 text-[#4A3B1F]">
                          {note.noteName}
                        </Text>
                        <Text className="text-xs text-[#6B5A38]">{note.solfa}</Text>
                      </View>
                    </View>
                    <View
                      className="flex items-center justify-center rounded-full border border-[#566E5C] px-4 py-1"
                      ariaLabel={`播放${note.positionLabel}上的音 ${note.noteName}`}
                      data-testid={`listen-${note.id}`}
                      onClick={() => playNote(note)}
                    >
                      <Text className="text-xs font-medium leading-5 text-[#566E5C]">
                        {listenLabel}
                      </Text>
                    </View>
                  </View>
                )
              })}
            </View>
            {audioError ? (
              <Text className="mt-2 block text-xs text-[#C97862]">
                刚才播放失败了，请再点一次试试
              </Text>
            ) : null}

            <View className="mt-5 flex flex-col gap-2 rounded-xl bg-[#566E5C]/10 p-4">
              <Text className="block text-sm font-medium text-[#4A3B1F]">学习小贴士</Text>
              {payload.tips.map((tip) => (
                <Text key={tip} className="block text-xs leading-5 text-[#6B5A38]">
                  {`· ${tip}`}
                </Text>
              ))}
            </View>

            <View
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#566E5C] py-3"
              ariaLabel="开始扩展练习"
              onClick={goQuiz}
            >
              <Text className="text-base font-medium text-[#FDF7E9]">开始扩展练习</Text>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  )
}
