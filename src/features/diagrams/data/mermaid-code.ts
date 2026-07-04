export interface DiagramDefinition {
  id: string
  label: string
  description: string
  code: string
}

export const DIAGRAMS: DiagramDefinition[] = [
  {
    id: 'er-diagram',
    label: 'ER Diagram',
    description: 'Entity-Relationship diagram showing the database schema for ReqPilot AI.',
    code: `erDiagram
    Organization ||--o{ User : has
    Organization ||--o{ Project : owns
    Organization ||--o{ Template : defines
    Organization ||--o{ Document : contains

    User ||--o{ Project : owns
    User }o--o{ Project : assigned_to
    User ||--o{ Chat : creates
    User ||--o{ Meeting : conducts
    User ||--o{ Activity : logs
    User ||--o{ Comment : writes
    User ||--o{ Template : creates

    Project ||--o{ Requirement : contains
    Project ||--o{ Activity : tracks

    Requirement ||--o{ Comment : has
    Requirement ||--o{ Requirement : decomposes

    Chat ||--o{ Message : contains

    Meeting ||--o{ MeetingMessage : records

    Organization {
        string id PK
        string name
        string slug UK
        string logo "nullable"
        datetime createdAt
        datetime updatedAt
    }

    User {
        string id PK
        string email UK
        string name "nullable"
        string avatarUrl "nullable"
        string passwordHash "nullable"
        string googleId UK "nullable"
        enum role
        string resetToken "nullable"
        datetime resetTokenExp "nullable"
        string organizationId FK
        datetime createdAt
        datetime updatedAt
    }

    Project {
        string id PK
        string name
        string description "nullable"
        enum status
        enum priority
        int progress
        datetime dueDate "nullable"
        string organizationId FK
        string ownerId FK
        string templateId FK "nullable"
        datetime createdAt
        datetime updatedAt
    }

    Requirement {
        string id PK
        string title
        string description "nullable"
        enum type
        enum status
        enum priority
        string projectId FK
        string parentId FK "nullable"
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    Chat {
        string id PK
        string title
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Message {
        string id PK
        string role
        string content
        string chatId FK
        datetime createdAt
    }

    Meeting {
        string id PK
        string title
        enum status
        string summary "nullable"
        int duration
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    MeetingMessage {
        string id PK
        string role
        string content
        string meetingId FK
        datetime createdAt
    }

    Document {
        string id PK
        string title
        string type
        string content
        string organizationId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    Template {
        string id PK
        string name
        string description "nullable"
        string icon "nullable"
        enum defaultStatus
        enum defaultPriority
        string category "nullable"
        string organizationId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    Activity {
        string id PK
        string action
        string entity
        string entityId "nullable"
        json metadata "nullable"
        string projectId FK "nullable"
        string userId FK
        datetime createdAt
    }

    Comment {
        string id PK
        string content
        string requirementId FK "nullable"
        string authorId FK
        datetime createdAt
        datetime updatedAt
    }`,
  },
  {
    id: 'class-diagram',
    label: 'Class Diagram',
    description: 'UML Class diagram illustrating the core domain models and their relationships.',
    code: `classDiagram
    class Organization {
        +String id
        +String name
        +String slug
        +String logo
        +DateTime createdAt
        +DateTime updatedAt
        +getUsers() User[]
        +getProjects() Project[]
        +getTemplates() Template[]
        +getDocuments() Document[]
    }

    class User {
        +String id
        +String email
        +String name
        +String avatarUrl
        +String passwordHash
        +String googleId
        +UserRole role
        +String resetToken
        +DateTime resetTokenExp
        +String organizationId
        +DateTime createdAt
        +DateTime updatedAt
        +getOrganization() Organization
        +getOwnedProjects() Project[]
        +getAssignedProjects() Project[]
        +createProject(data) Project
        +startMeeting(title) Meeting
    }

    class Project {
        +String id
        +String name
        +String description
        +ProjectStatus status
        +Priority priority
        +Int progress
        +DateTime dueDate
        +String organizationId
        +String ownerId
        +String templateId
        +DateTime createdAt
        +DateTime updatedAt
        +getRequirements() Requirement[]
        +getActivity() Activity[]
        +updateStatus(status) void
        +calculateProgress() Int
    }

    class Requirement {
        +String id
        +String title
        +String description
        +RequirementType type
        +RequirementStatus status
        +Priority priority
        +String projectId
        +String parentId
        +String createdById
        +DateTime createdAt
        +DateTime updatedAt
        +getChildren() Requirement[]
        +getParent() Requirement
        +getComments() Comment[]
    }

    class Document {
        +String id
        +String title
        +String type
        +String content
        +String organizationId
        +String createdById
        +DateTime createdAt
        +DateTime updatedAt
        +save(content) void
    }

    class Chat {
        +String id
        +String title
        +String userId
        +DateTime createdAt
        +DateTime updatedAt
        +getMessages() Message[]
        +sendMessage(content) Message
    }

    class Message {
        +String id
        +String role
        +String content
        +String chatId
        +DateTime createdAt
    }

    class Meeting {
        +String id
        +String title
        +MeetingStatus status
        +String summary
        +Int duration
        +String userId
        +DateTime createdAt
        +DateTime updatedAt
        +getMessages() MeetingMessage[]
        +generateSummary() String
    }

    class MeetingMessage {
        +String id
        +String role
        +String content
        +String meetingId
        +DateTime createdAt
    }

    class Template {
        +String id
        +String name
        +String description
        +String icon
        +ProjectStatus defaultStatus
        +Priority defaultPriority
        +String category
        +String organizationId
        +String createdById
        +DateTime createdAt
        +DateTime updatedAt
        +applyToProject(project) void
    }

    class Activity {
        +String id
        +String action
        +String entity
        +String entityId
        +Json metadata
        +String projectId
        +String userId
        +DateTime createdAt
    }

    class Comment {
        +String id
        +String content
        +String requirementId
        +String authorId
        +DateTime createdAt
        +DateTime updatedAt
    }

    Organization "1" --> "*" User : has
    Organization "1" --> "*" Project : owns
    Organization "1" --> "*" Template : defines
    Organization "1" --> "*" Document : contains
    User "1" --> "*" Project : owns
    User "*" --> "*" Project : assigned to
    User "1" --> "*" Chat : creates
    User "1" --> "*" Meeting : conducts
    User "1" --> "*" Activity : logs
    Project "1" --> "*" Requirement : contains
    Requirement "1" --> "*" Comment : has
    Requirement "1" --> "*" Requirement : decomposes
    Chat "1" --> "*" Message : contains
    Meeting "1" --> "*" MeetingMessage : records
    Project "1" --> "1" Template : uses`,
  },
  {
    id: 'use-case-diagram',
    label: 'Use Case Diagram',
    description: 'Use case diagram depicting actors and their interactions with the system.',
    code: `---
title: ReqPilot AI - Use Cases
---
graph TD
    subgraph "ReqPilot AI System"
        UC1["Register Account"]
        UC2["Log In"]
        UC3["Manage Projects"]
        UC4["Manage Requirements"]
        UC5["Use AI Chat"]
        UC6["Conduct Voice Meeting"]
        UC7["Edit Specifications"]
        UC8["View Dashboard"]
        UC9["Manage Team"]
        UC10["Generate Reports"]
    end

    subgraph "Actors"
        A1["Product Manager"]
        A2["Business Analyst"]
        A3["Developer"]
        A4["QA Engineer"]
        A5["Stakeholder"]
    end

    A1 --- UC1
    A1 --- UC2
    A1 --- UC3
    A1 --- UC4
    A1 --- UC5
    A1 --- UC6
    A1 --- UC8
    A1 --- UC9
    A1 --- UC10

    A2 --- UC1
    A2 --- UC2
    A2 --- UC3
    A2 --- UC4
    A2 --- UC5
    A2 --- UC7
    A2 --- UC8

    A3 --- UC2
    A3 --- UC3
    A3 --- UC4
    A3 --- UC5
    A3 --- UC8

    A4 --- UC2
    A4 --- UC5
    A4 --- UC8
    A4 --- UC10

    A5 --- UC2
    A5 --- UC5
    A5 --- UC8`,
  },
  {
    id: 'activity-diagram',
    label: 'Activity Diagram',
    description: 'Activity diagram for the requirements management workflow.',
    code: `---
title: Requirements Management Workflow
---
stateDiagram-v2
    [*] --> Draft : Create Requirement

    state Draft {
        [*] --> EditContent
        EditContent --> SaveDraft
        SaveDraft --> EditContent : Continue editing
        SaveDraft --> SubmitReview : Ready for review
    }

    Draft --> InReview : Submit for Review

    state InReview {
        [*] --> ReviewContent
        ReviewContent --> Approve : Meets criteria
        ReviewContent --> RequestChanges : Needs changes
        RequestChanges --> ReviewContent : Updated
    }

    InReview --> Approved : Approved
    InReview --> Draft : Changes requested

    Approved --> InImplementation : Assign to sprint

    state InImplementation {
        [*] --> Develop
        Develop --> Test
        Test --> Develop : Fix issues
    }

    InImplementation --> Verified : Tests pass
    Verified --> [*] : Requirement complete

    Approved --> Rejected : Decision to reject
    Rejected --> [*] : Archived`,
  },
  {
    id: 'sequence-diagram',
    label: 'Sequence Diagram',
    description: 'Sequence diagram showing the AI chat interaction flow.',
    code: `---
title: AI Chat Interaction
---
sequenceDiagram
    actor User
    participant Browser as Web Browser
    participant NextJS as Next.js App
    participant API as API Route
    participant DB as PostgreSQL
    participant AI as LLM Service

    User->>Browser: Types question
    Browser->>NextJS: Renders ChatInput
    NextJS->>API: POST /api/chats/:id/messages
    API->>DB: Store user message
    DB-->>API: Message saved
    API-->>NextJS: Return saved message
    NextJS->>Browser: Display user message + typing indicator

    API->>AI: Forward question + context
    AI-->>API: Generate response
    API->>DB: Store AI response
    DB-->>API: Response saved
    API-->>NextJS: Return AI message + suggestions
    NextJS->>Browser: Render markdown response + suggested questions

    User->>Browser: Clicks suggested question
    Browser->>NextJS: Pre-fills input
    NextJS->>API: POST /api/chats/:id/messages
    API->>DB: Store follow-up
    DB-->>API: Saved
    API->>AI: Forward follow-up
    AI-->>API: Generate response
    API->>DB: Store response
    DB-->>API: Saved
    API-->>NextJS: Return response
    NextJS->>Browser: Display response`,
  },
  {
    id: 'flowchart',
    label: 'Flowchart',
    description: 'Flowchart illustrating the user journey from registration to first project.',
    code: `---
title: User Onboarding Flowchart
---
flowchart TD
    Start([User visits ReqPilot.ai]) --> Auth{Has account?}

    Auth -->|No| Register[Register with email or Google]
    Register --> CreateOrg[Auto-create Organization]
    CreateOrg --> Welcome[Show Welcome Screen]

    Auth -->|Yes| Login[Log In]
    Login --> Dashboard[Redirect to Dashboard]

    Welcome --> EmptyState[Empty Dashboard]
    EmptyState --> CreateProject[Create First Project]

    Dashboard --> Overview[View Analytics & Activity]
    Overview --> Action{What to do next?}

    Action -->|Define requirements| NewReq[Add Requirements]
    Action -->|Use AI| AIChat[Ask AI Analyst]
    Action -->|Discuss| Meeting[Start Voice Meeting]
    Action -->|Document| Specs[Edit Specifications]

    NewReq --> SetType[Choose type: Functional/Story/etc.]
    SetType --> SetDetails[Add title, priority, parent]
    SetDetails --> SaveReq[Save Requirement]
    SaveReq --> Review[Review & Approve]

    AIChat --> ChatMessages[Send messages]
    ChatMessages --> AIResponse[Receive AI responses]

    Meeting --> Transcribe[Real-time transcription]
    Transcribe --> Summary[Generate meeting summary]

    Specs --> EditMD[Edit Markdown content]
    EditMD --> AutoSave[Auto-save to database]

    Review --> ProjectProgress[Track project progress]
    AIResponse --> ProjectProgress
    Summary --> ProjectProgress
    AutoSave --> ProjectProgress

    ProjectProgress --> Export{Ready to ship?}
    Export -->|Yes| Deploy[Use Deployment Checklist]
    Export -->|No| Action

    Deploy --> Done([Project Complete!])`,
  },
]
