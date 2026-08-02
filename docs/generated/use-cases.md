# Use Cases

## Use Case UC-001: Conduct AI Requirements Analysis

**Actor:** Business Analyst
**Description:** The business analyst describes a project idea and the AI systematically elicits requirements across all coverage areas.
**Preconditions:** User is authenticated and on the AI Analyst page.
**Postconditions:** A completed analysis session with all 9 areas covered and requirements identified.

**Main Flow:**
1. User enters project idea text (min 10 characters)
2. System creates analysis session and sends to AI
3. AI returns initial analysis with first question
4. User answers the question
5. AI processes answer, identifies requirements, selects next area, asks next question
6. Steps 4-5 repeat until all areas are covered
7. System marks analysis as COMPLETED and displays summary

**Alternative Flows:**
- **3a. AI Error**: If the AI fails to respond, system shows error message and allows retry
- **5a. Incomplete Answer**: If answer lacks detail, AI may ask follow-up within same area
- **7a. Early Completion**: AI may determine all areas covered before explicit checklist is done

**Business Rules:**
- Only one question is asked at a time
- Each requirement is deduplicated before adding to the list
- Coverage areas are tracked as a set of strings

## Use Case UC-002: Participate in Voice Meeting

**Actor:** User
**Description:** User starts a voice meeting, speaks naturally, and the AI participates as a conversational partner.
**Preconditions:** User is authenticated and on a meeting page. Microphone permissions granted.
**Postconditions:** Meeting is completed with full transcript and optional summary.

**Main Flow:**
1. User clicks "Start Meeting"
2. System requests microphone access
3. System initializes speech recognition and audio analysis
4. User speaks, system transcribes in real-time
5. System saves final transcript as user message
6. System sends transcript context to AI
7. AI generates response, system saves and speaks via TTS
8. User may pause, resume, or interrupt at any time
9. User clicks "End" to stop the meeting
10. System marks meeting as COMPLETED

**Alternative Flows:**
- **2a. Permission Denied**: Error message shown, meeting cannot start
- **4a. No Speech Detected**: Wave shows low activity, no transcripts generated
- **7a. AI Unavailable**: Response skipped, meeting continues without AI
- **8a. Interrupt**: Mute AI button stops TTS immediately

**Business Rules:**
- Maximum 20 recent transcripts sent as context to AI
- AI responses limited to 150 tokens for conversational flow

## Use Case UC-003: Generate Project Documentation

**Actor:** Business Analyst
**Description:** User generates comprehensive project documentation using reusable AI prompt templates.
**Preconditions:** User is authenticated on the documents page. OpenAI API is configured.
**Postconditions:** Generated documents are available for preview and download.

**Main Flow:**
1. User selects a document type from 18 available templates
2. User clicks "AI Generate" for the selected type
3. System sends project context and prompt template to AI
4. AI generates structured markdown content
5. System displays generated document in preview list
6. User can preview content in modal
7. User can download as .md file

**Alternative Flows:**
- **3a. API Error**: Error message displayed, user can retry
- **4a. Empty Response**: System handles gracefully with fallback message
- **6a. Regenerate**: User can generate again for different output

**Business Rules:**
- Each document type has a unique system prompt and user prompt template
- Templates are fully reusable with different project contexts
- Max 4096 tokens per document generation
