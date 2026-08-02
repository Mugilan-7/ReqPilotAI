interface SpeechRecognitionResultType {
  readonly transcript: string
}

interface SpeechRecognitionAlternativeType {
  readonly transcript: string
}

interface SpeechRecognitionResultListType {
  readonly length: number
  item(index: number): SpeechRecognitionAlternativeType
  [index: number]: SpeechRecognitionAlternativeType
}

interface SpeechRecognitionEventType {
  readonly resultIndex: number
  readonly results: SpeechRecognitionResultListType
}

interface SpeechRecognitionType extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((this: SpeechRecognitionType, event: SpeechRecognitionEventType) => void) | null
  onerror: ((this: SpeechRecognitionType, event: Event) => void) | null
  onend: ((this: SpeechRecognitionType, event: Event) => void) | null
  start(): void
  stop(): void
  abort(): void
}

declare let SpeechRecognition: {
  new (): SpeechRecognitionType
  prototype: SpeechRecognitionType
}

declare let webkitSpeechRecognition: {
  new (): SpeechRecognitionType
  prototype: SpeechRecognitionType
}
