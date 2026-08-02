# User Stories

## Epic: Authentication

### US-001: User Registration
**As a** new visitor, **I want** to create an account with my email and password **so that** I can access the platform.
- **Priority**: HIGH
- **Story Points**: 3
- **Acceptance Criteria**:
  - Registration form requires name, email, password, and confirm password
  - Email must be valid and unique
  - Password must be at least 8 characters with mixed case
  - Welcome email is sent after successful registration
  - User is automatically logged in after registration

### US-002: Google Login
**As a** user, **I want** to log in with my Google account **so that** I don't need to remember another password.
- **Priority**: HIGH
- **Story Points**: 5
- **Acceptance Criteria**:
  - Google Sign-In button is displayed on login page
  - Google Identity Services popup appears on click
  - New Google users are automatically registered
  - Existing Google users are logged in immediately

### US-003: Password Reset
**As a** user, **I want** to reset my password via email **so that** I can regain access if I forget it.
- **Priority**: HIGH
- **Story Points**: 3
- **Acceptance Criteria**:
  - "Forgot Password" link on login page
  - Email field with validation
  - Success message shown regardless of whether email exists
  - Email contains reset link with expiring token
  - Reset form validates token and allows new password

## Epic: AI Business Analyst

### US-004: Start Requirements Analysis
**As a** business analyst, **I want** to describe my project idea **so that** the AI can analyze and identify requirements.
- **Priority**: HIGH
- **Story Points**: 5
- **Acceptance Criteria**:
  - Text area for project idea input (min 10 characters)
  - "Start Analysis" button triggers AI processing
  - Progress indicator shows during analysis
  - First question appears after analysis begins

### US-005: Answer AI Questions
**As a** business analyst, **I want** to answer one question at a time **so that** I can systematically cover all requirement areas.
- **Priority**: HIGH
- **Story Points**: 5
- **Acceptance Criteria**:
  - Only one question shown at a time
  - Answer input with submit button
  - Previous answers visible in chat history
  - Coverage grid updates after each answer
  - Questions continue until all 9 areas are covered

### US-006: View Analysis Results
**As a** business analyst, **I want** to see a summary of identified requirements **so that** I can review and use them for documentation.
- **Priority**: MEDIUM
- **Story Points**: 3
- **Acceptance Criteria**:
  - Completion message with summary
  - All identified requirements grouped by area
  - Coverage status for each of the 9 areas
  - Option to export or regenerate

## Epic: Voice Meetings

### US-007: Start Voice Meeting
**As a** user, **I want** to start a voice meeting with real-time transcription **so that** I can capture my thoughts verbally.
- **Priority**: HIGH
- **Story Points**: 5
- **Acceptance Criteria**:
  - Microphone permission requested on start
  - Recording indicator shows active status
  - Speech is transcribed in real-time with interim results
  - Wave animation responds to voice amplitude

### US-008: Pause and Resume
**As a** user, **I want** to pause and resume the meeting **so that** I can take breaks or handle interruptions.
- **Priority**: MEDIUM
- **Story Points**: 2
- **Acceptance Criteria**:
  - Pause button stops recording and AI speaking
  - Status changes to "Paused"
  - Resume button restarts recording
  - No audio data is lost during pause

### US-009: Interrupt AI
**As a** user, **I want** to mute the AI while it's speaking **so that** I can interject or change the topic.
- **Priority**: MEDIUM
- **Story Points**: 2
- **Acceptance Criteria**:
  - "Mute AI" button appears when AI is speaking
  - Clicking immediately stops speech synthesis
  - AI waits for next user input

### US-010: Generate Meeting Summary
**As a** user, **I want** to generate an AI summary of the meeting **so that** I can quickly review key points and decisions.
- **Priority**: HIGH
- **Story Points**: 5
- **Acceptance Criteria**:
  - Summary button available after meeting ends
  - Uses OpenAI LLM for intelligent summary (falls back to regex)
  - Includes overview, key topics, decisions, and action items
  - Summary is saved with the meeting record

## Epic: Document Generation

### US-011: Generate Document from Template
**As a** business analyst, **I want** to generate any document type from a reusable prompt template **so that** I can produce consistent, high-quality documentation.
- **Priority**: HIGH
- **Story Points**: 8
- **Acceptance Criteria**:
  - 18 document types available for selection
  - Each type uses a specialized prompt template
  - Generated content includes project-specific context
  - Preview shows generated content before download
  - Download available as .md file

### US-012: Export All Documents
**As a** project manager, **I want** to download all project documents as a ZIP archive **so that** I can share them with stakeholders.
- **Priority**: MEDIUM
- **Story Points**: 3
- **Acceptance Criteria**:
  - "Export ZIP" button in document page
  - All documents are included as individual .md files
  - Archive is downloaded automatically
  - README.md is included with generation date
