# Test Cases

## Module: Authentication

### TC-001: Successful User Registration
**Priority**: HIGH
**Type**: Functional
**Preconditions**: User is on the signup page
**Test Steps**:
1. Enter name "Test User"
2. Enter email "test@example.com"
3. Enter password "Password123!"
4. Enter confirm password "Password123!"
5. Click "Sign Up"
**Expected Results**:
- Account is created
- User is redirected to dashboard
- Welcome toast notification appears

### TC-002: Duplicate Email Registration
**Priority**: HIGH
**Type**: Functional
**Preconditions**: User "test@example.com" already exists
**Test Steps**:
1. Enter name "Another User"
2. Enter email "test@example.com"
3. Enter password "Password123!"
4. Click "Sign Up"
**Expected Results**:
- Error message "Email already registered" displayed
- No account created
- User remains on signup page

### TC-003: Password Strength Validation
**Priority**: MEDIUM
**Type**: Functional
**Preconditions**: User on signup page
**Test Steps**:
1. Enter password "abc"
2. Observe strength indicator
3. Enter password "Password123!"
4. Observe strength indicator
**Expected Results**:
- "abc" shows weak strength, error message
- "Password123!" shows strong strength, no error

### TC-004: Login with Valid Credentials
**Priority**: HIGH
**Type**: Functional
**Preconditions**: Registered user exists
**Test Steps**:
1. Navigate to /login
2. Enter email and valid password
3. Click "Log In"
**Expected Results**:
- Redirected to dashboard
- JWT cookie is set
- User name displayed in header

### TC-005: Login with Invalid Password
**Priority**: HIGH
**Type**: Functional
**Preconditions**: Registered user exists
**Test Steps**:
1. Enter valid email
2. Enter wrong password
3. Click "Log In"
**Expected Results**:
- Error "Invalid email or password"
- No redirect
- Remains on login page

### TC-006: Password Reset Flow
**Priority**: HIGH
**Type**: Integration
**Preconditions**: Registered user exists
**Test Steps**:
1. Click "Forgot Password" on login page
2. Enter registered email
3. Click "Send Reset Link"
4. Check email inbox
5. Click reset link
6. Enter new password
7. Confirm new password
8. Click "Reset Password"
**Expected Results**:
- Success message shown after step 3
- Reset email received with valid token
- Password updated after step 8
- Can log in with new password
- Cannot log in with old password

## Module: AI Business Analyst

### TC-007: Start New Analysis
**Priority**: HIGH
**Type**: Functional
**Preconditions**: User is authenticated
**Test Steps**:
1. Navigate to /ai-analyst
2. Enter project idea (100+ characters)
3. Click "Start Analysis"
**Expected Results**:
- New session created
- Progress bar shows initial state
- First AI question displayed
- Coverage grid shows PROJECT_OVERVIEW as active

### TC-008: Answer Question and Progress
**Priority**: HIGH
**Type**: Functional
**Preconditions**: Active analysis session with current question
**Test Steps**:
1. Type answer in input field
2. Click send/submit
3. Wait for AI processing
**Expected Results**:
- Answer appears in message history
- Next question or follow-up appears
- Coverage grid updates if area completed
- New requirements added to identified list

### TC-009: Complete All Coverage Areas
**Priority**: MEDIUM
**Type**: Integration
**Preconditions**: Active analysis session
**Test Steps**:
1. Answer all 9 area questions
2. Follow any follow-up questions
3. Observe completion state
**Expected Results**:
- Session status changes to COMPLETED
- Completion summary displayed
- All 9 areas marked as covered
- Full requirements list available

## Module: Voice Meetings

### TC-010: Start Voice Meeting
**Priority**: HIGH
**Type**: Functional
**Preconditions**: Chrome browser, microphone permission
**Test Steps**:
1. Navigate to /meetings
2. Click "New Meeting"
3. Click "Start Meeting"
**Expected Results**:
- Meeting record created (ACTIVE status)
- Wave animation active
- Status shows "Listening"
- Microphone indicator in browser shows active

### TC-011: Real-Time Transcription
**Priority**: HIGH
**Type**: Functional
**Preconditions**: Active meeting, microphone working
**Test Steps**:
1. Speak "Hello, this is a test meeting"
2. Observe transcript
3. Wait for AI response
**Expected Results**:
- Interim transcript appears with cursor animation
- Final text saved as user message
- AI generates and speaks conversational response
- New assistant message appears in transcript

### TC-012: Pause and Resume
**Priority**: MEDIUM
**Type**: Functional
**Preconditions**: Active meeting
**Test Steps**:
1. Click "Pause"
2. Observe status
3. Click "Resume"
4. Speak and observe
**Expected Results**:
- After pause: status "Paused", recognition stops, wave shows inactive
- After resume: status "Listening", recognition restarts, transcript continues

### TC-013: Generate Meeting Summary
**Priority**: HIGH
**Type**: Integration
**Preconditions**: Completed meeting with transcripts
**Test Steps**:
1. Navigate to completed meeting
2. Click "View Summary"
3. Click "Generate Summary"
**Expected Results**:
- Loading state during generation
- Summary displayed with stats (messages, words, duration)
- Topics, decisions, action items listed
- Close button hides summary

## Module: Document Generation

### TC-014: Generate Single Document with AI
**Priority**: HIGH
**Type**: Integration
**Preconditions**: OpenAI API configured, user authenticated
**Test Steps**:
1. Navigate to /documents
2. Click "AI Generate" on any document card
**Expected Results**:
- Loading spinner on the card
- Document appears in generated list after completion
- Preview and MD download buttons available

### TC-015: Preview Generated Document
**Priority**: MEDIUM
**Type**: Functional
**Preconditions**: At least one generated document
**Test Steps**:
1. Click "Preview" on a generated document
**Expected Results**:
- Modal opens with full document content
- "Download .md" button visible
- Clicking outside modal closes it

### TC-016: Download as Markdown
**Priority**: MEDIUM
**Type**: Functional
**Preconditions**: Generated document preview open
**Test Steps**:
1. Click "Download .md" in preview modal
**Expected Results**:
- Browser downloads a .md file
- Filename matches document type (e.g., executive-summary.md)
- File content is valid markdown

### TC-017: Generate All Documents
**Priority**: MEDIUM
**Type**: Integration
**Preconditions**: OpenAI API configured, user authenticated
**Test Steps**:
1. Navigate to /documents
2. Click "Generate All with AI"
**Expected Results**:
- All 18 document types are generated sequentially
- Progress tracked in generated documents section
- Each doc has Preview and MD download buttons
- Banner shows count (18/18)
