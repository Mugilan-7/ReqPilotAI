'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface VoiceMeetingOptions {
  onTranscript: (text: string) => void
  onInterimTranscript?: (text: string) => void
}

export interface VoiceMeetingState {
  isListening: boolean
  isSpeaking: boolean
  isPaused: boolean
  isSpeechDetected: boolean
  amplitude: number
  error: string | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
}

interface SpeechRecognitionEvent {
  resultIndex: number
  results: SpeechRecognitionResult[]
}

interface SpeechRecognitionResult {
  isFinal: boolean
  [index: number]: { transcript: string }
}

interface SpeechRecognitionErrorEvent {
  error: string
}

export function useVoiceMeeting({ onTranscript, onInterimTranscript }: VoiceMeetingOptions) {
  const [state, setState] = useState<VoiceMeetingState>({
    isListening: false,
    isSpeaking: false,
    isPaused: false,
    isSpeechDetected: false,
    amplitude: 0,
    error: null,
  })

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthesisRef = useRef<SpeechSynthesis | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animFrameRef = useRef<number>(0)
  const synthVoiceRef = useRef<SpeechSynthesisVoice | null>(null)
  const finalTranscriptRef = useRef('')

  const cleanupAudio = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = 0
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect()
      sourceRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    analyserRef.current = null
  }, [])

  const analyzeAudioRef = useRef<() => void>(() => {})

  const setupRecognition = useCallback(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return null

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript + ' '
        } else {
          interim += result[0].transcript
        }
      }

      if (final) {
        finalTranscriptRef.current += final
        onTranscript(final.trim())
      }

      if (interim && onInterimTranscript) {
        onInterimTranscript(interim.trim())
      }
    }

    recognition.onerror = () => {}

    return recognition
  }, [onTranscript, onInterimTranscript])

  const analyzeAudio = useCallback(() => {
    if (!analyserRef.current) return
    const data = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(data)
    const avg = data.reduce((a, b) => a + b, 0) / data.length
    const normalized = Math.min(avg / 128, 1)

    setState((prev) => ({
      ...prev,
      amplitude: normalized,
      isSpeechDetected: normalized > 0.08,
    }))

    animFrameRef.current = requestAnimationFrame(analyzeAudioRef.current)
  }, [])

  useEffect(() => {
    analyzeAudioRef.current = analyzeAudio
  })

  const start = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, error: null }))

      const recognition = setupRecognition()
      if (!recognition) {
        throw new Error('Speech recognition is not supported in this browser')
      }

      recognition.start()
      recognitionRef.current = recognition

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext
      const source = audioContext.createMediaStreamSource(stream)
      sourceRef.current = source
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser
      analyzeAudio()

      synthesisRef.current = window.speechSynthesis
      if (synthesisRef.current) {
        const voices = synthesisRef.current.getVoices()
        synthVoiceRef.current = voices.find((v) => v.lang.startsWith('en')) || voices[0] || null
      }

      setState((prev) => ({
        ...prev,
        isListening: true,
        isPaused: false,
        isSpeaking: false,
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start voice meeting'
      setState((prev) => ({ ...prev, error: message }))
    }
  }, [setupRecognition, analyzeAudio])

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
      recognitionRef.current = null
    }
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
      synthesisRef.current = null
    }
    cleanupAudio()
    finalTranscriptRef.current = ''
    setState({
      isListening: false,
      isSpeaking: false,
      isPaused: false,
      isSpeechDetected: false,
      amplitude: 0,
      error: null,
    })
  }, [cleanupAudio])

  const pause = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
    }
    if (synthesisRef.current) {
      synthesisRef.current.pause()
    }
    setState((prev) => ({ ...prev, isPaused: true, isListening: false }))
  }, [])

  const resume = useCallback(() => {
    if (!audioContextRef.current) {
      start()
      return
    }
    const recognition = setupRecognition()
    if (recognition) {
      recognition.start()
      recognitionRef.current = recognition
    }
    if (synthesisRef.current) {
      synthesisRef.current.resume()
    }
    setState((prev) => ({ ...prev, isPaused: false, isListening: true }))
  }, [start, setupRecognition])

  const speak = useCallback((text: string) => {
    if (!synthesisRef.current) return
    synthesisRef.current.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = synthVoiceRef.current
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.volume = 1.0
    utterance.onstart = () => setState((prev) => ({ ...prev, isSpeaking: true }))
    utterance.onend = () => setState((prev) => ({ ...prev, isSpeaking: false }))
    utterance.onerror = () => setState((prev) => ({ ...prev, isSpeaking: false }))
    synthesisRef.current.speak(utterance)
  }, [])

  const stopSpeaking = useCallback(() => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
    }
    setState((prev) => ({ ...prev, isSpeaking: false }))
  }, [])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {}
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel()
      }
      cleanupAudio()
    }
  }, [cleanupAudio])

  return {
    ...state,
    start,
    stop,
    pause,
    resume,
    speak,
    stopSpeaking,
  }
}
