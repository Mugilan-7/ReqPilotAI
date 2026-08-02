# Acceptance Criteria

## Feature: User Authentication

### Scenario: Successful Registration
**Given** a visitor on the signup page
**When** they enter a valid name, email, and password
**Then** the account is created
**And** they are redirected to the dashboard
**And** a welcome email is sent

### Scenario: Duplicate Email Registration
**Given** an existing user with email "test@example.com"
**When** a new visitor tries to register with the same email
**Then** an error "Email already registered" is displayed
**And** no account is created

### Scenario: Weak Password
**Given** a visitor on the signup page
**When** they enter a password shorter than 8 characters
**Then** an error "Password must be at least 8 characters" is displayed
**And** the form is not submitted

### Scenario: Password Reset Flow
**Given** a registered user who forgot their password
**When** they submit their email on the forgot-password page
**Then** a success message is shown
**And** a reset email is sent with a valid token
**When** they click the reset link and enter a new password
**Then** the password is updated
**And** they can log in with the new password

### Scenario: Invalid Reset Token
**Given** an expired or invalid reset token
**When** the user visits the reset-password page
**Then** an error "Invalid or expired token" is displayed
**And** the password is not changed

## Feature: AI Business Analyst

### Scenario: Start New Analysis
**Given** the user on the AI Analyst page
**When** they enter a project idea with at least 10 characters
**And** click "Start Analysis"
**Then** a new analysis session is created
**And** the first question from the AI is displayed
**And** the coverage grid shows PROJECT_OVERVIEW as in progress
**And** identified requirements panel shows initial findings

### Scenario: Answer Question Progress
**Given** an active analysis session with a current question
**When** the user submits an answer
**Then** the answer is saved to the message history
**And** the AI processes the answer and asks the next question
**And** the coverage grid updates with newly covered areas
**And** new requirements are added to the identified list

### Scenario: Complete Analysis
**Given** all 9 requirement areas have been covered
**When** the AI determines no more questions are needed
**Then** the session status changes to COMPLETED
**And** a completion summary is displayed
**And** all identified requirements are shown grouped by area

## Feature: Voice Meetings

### Scenario: Start Voice Meeting
**Given** the user on the meeting page
**When** they click "Start Meeting"
**Then** microphone permission is requested
**And** speech recognition begins
**And** the wave animation activates
**And** the status shows "Listening"
**And** an ACTIVE meeting record is created

### Scenario: Real-Time Transcription
**Given** an active voice meeting
**When** the user speaks
**Then** interim transcripts appear in real-time with cursor animation
**And** final transcripts are saved as user messages
**And** the AI generates and speaks a response
**And** the conversation scrolls to the latest message

### Scenario: Pause and Resume
**Given** an active voice meeting
**When** the user clicks "Pause"
**Then** speech recognition stops
**And** AI speech pauses
**And** status changes to "Paused"
**When** the user clicks "Resume"
**Then** speech recognition restarts
**And** status changes to "Listening"

### Scenario: Mute AI
**Given** the AI is speaking during a meeting
**When** the user clicks "Mute AI"
**Then** speech synthesis stops immediately
**And** the "Mute AI" button disappears
**And** the user can start speaking again

## Feature: Document Generation

### Scenario: Generate Single Document
**Given** the user on the documents page
**When** they click "AI Generate" on a document card
**Then** a loading indicator appears
**And** the AI generates content using the prompt template
**And** the generated document appears in the list
**And** Preview and Download buttons become available

### Scenario: Preview Generated Document
**Given** a generated document exists
**When** the user clicks "Preview"
**Then** a modal opens with the full document content
**And** a "Download .md" button is available
**And** clicking outside closes the modal

### Scenario: Download as Markdown
**Given** a generated document preview is shown
**When** the user clicks "Download .md"
**Then** a .md file is downloaded with the document content
**And** the filename matches the document type
