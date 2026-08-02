# Sequence Diagram — AI Voice Meeting

The real-time voice meeting flow showing speech recognition, AI response generation, and TTS playback.

```mermaid
sequenceDiagram
    actor User
    participant Browser as Web Browser
    participant React as React App
    participant API as Next.js API
    participant DB as PostgreSQL
    participant OpenAI as GPT-4o-mini

    User->>Browser: Click "Start Meeting"
    Browser->>React: Request microphone
    React->>Browser: getUserMedia()
    Browser-->>React: Audio stream granted

    React->>Browser: Start SpeechRecognition
    React->>Browser: Start AudioContext (wave viz)
    React-->>User: Status: "Listening"

    User->>Browser: Speak naturally
    Browser->>React: SpeechRecognition.onresult
    React->>React: Interim transcript (cursor)
    Browser-->>React: Final transcript
    React->>React: setInterimTranscript('')

    React->>API: POST /api/meetings/:id/messages
    API->>DB: INSERT meeting_transcript (role: user)
    DB-->>API: Message saved
    API-->>React: Return message with id

    React->>API: POST /api/meetings/:id/ai-response
    API->>DB: SELECT last 20 transcripts
    DB-->>API: Conversation history
    API->>OpenAI: chat.completions.create (history)
    OpenAI-->>API: AI response text
    API->>DB: INSERT meeting_transcript (role: assistant)
    DB-->>API: Saved
    API-->>React: Return AI content

    React->>Browser: SpeechSynthesis.speak()
    Browser-->>User: Hear AI response
    React->>React: Add assistant message to UI

    User->>Browser: Click "Mute AI" (interrupt)
    Browser->>React: SpeechSynthesis.cancel()
    React-->>User: AI stops speaking

    User->>Browser: Click "End Meeting"
    React->>API: PATCH /api/meetings/:id (status: COMPLETED)
    API->>DB: UPDATE meetings SET status = 'COMPLETED'
    DB-->>API: Updated
    API-->>React: Meeting ended

    User->>Browser: Click "Generate Summary"
    React->>API: POST /api/meetings/:id/summary
    API->>DB: SELECT all transcripts
    DB-->>API: Full transcript
    API->>OpenAI: Generate structured summary
    OpenAI-->>API: Summary markdown
    API->>DB: UPDATE meetings SET summary = ...
    API-->>React: Summary + stats
    React-->>User: Display summary
```
