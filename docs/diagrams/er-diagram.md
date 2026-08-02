# ER Diagram — ReqPilot AI

Entity-Relationship diagram showing all 19 database models with multi-tenant architecture.

```mermaid
erDiagram
    Organization ||--o{ User : has
    Organization ||--o{ Project : owns
    Organization ||--o{ Document : contains
    Organization ||--o{ Meeting : records
    Organization ||--o{ Diagram : stores
    Organization ||--o{ Template : defines

    User ||--o{ Session : creates
    User ||--o{ Project : manages
    User ||--o{ Conversation : starts
    User ||--o{ Meeting : conducts
    User ||--o{ Document : authors
    User ||--o{ RequirementAnalysis : runs
    User ||--o{ Diagram : draws
    User ||--o{ Export : requests
    User ||--o{ Notification : receives
    User ||--o{ ActivityLog : generates
    User ||--o{ Comment : writes
    User ||--o{ DocumentVersion : creates

    Project ||--o{ Requirement : contains
    Project ||--o{ Document : has
    Project ||--o{ Meeting : schedules
    Project ||--o{ Diagram : includes
    Project ||--o{ Export : produces
    Project ||--o{ ActivityLog : tracks
    Project ||--o{ Conversation : references

    Conversation ||--o{ Message : contains

    Meeting ||--o{ MeetingTranscript : records

    RequirementAnalysis ||--o{ AnalysisMessage : logs

    Document ||--o{ DocumentVersion : versions
    Document ||--o{ DocumentShareLink : shares
    Document ||--o{ Comment : receives

    Organization {
        string id PK
        string name
        string slug UK
        datetime createdAt
        datetime updatedAt
    }

    User {
        string id PK
        string name
        string email UK
        string password "nullable"
        string image "nullable"
        enum role "ADMIN|MEMBER|VIEWER"
        string organizationId FK
        datetime createdAt
        datetime updatedAt
    }

    Project {
        string id PK
        string name
        string description "nullable"
        enum status "DRAFT|ACTIVE|COMPLETED|ARCHIVED"
        string organizationId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    Conversation {
        string id PK
        string title
        string userId FK
        string projectId FK "nullable"
        string organizationId FK
        datetime createdAt
        datetime updatedAt
    }

    Message {
        string id PK
        string role "user|assistant"
        string content
        string conversationId FK
        datetime createdAt
    }

    Meeting {
        string id PK
        string title
        enum status "ACTIVE|PAUSED|COMPLETED"
        string summary "nullable"
        int duration
        string userId FK
        string projectId FK "nullable"
        string organizationId FK
        datetime createdAt
        datetime updatedAt
    }

    MeetingTranscript {
        string id PK
        string role "user|assistant|system"
        string content
        string meetingId FK
        datetime createdAt
    }

    Requirement {
        string id PK
        string title
        string description "nullable"
        enum priority "LOW|MEDIUM|HIGH|CRITICAL"
        string projectId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    RequirementAnalysis {
        string id PK
        string projectIdea
        enum status "IN_PROGRESS|COMPLETED"
        json context
        string userId FK
        string projectId FK "nullable"
        datetime createdAt
        datetime updatedAt
    }

    AnalysisMessage {
        string id PK
        string role "user|assistant|system"
        string content
        json metadata "nullable"
        string analysisId FK
        datetime createdAt
    }

    Document {
        string id PK
        string title
        string type
        string content
        string organizationId FK
        string createdById FK
        string projectId FK "nullable"
        datetime createdAt
        datetime updatedAt
    }

    DocumentVersion {
        string id PK
        string content
        int version
        string documentId FK
        string createdById FK
        datetime createdAt
    }

    DocumentShareLink {
        string id PK
        string token UK
        datetime expiresAt "nullable"
        string documentId FK
        string createdById FK
        datetime createdAt
    }

    Diagram {
        string id PK
        string title
        enum type "ER_DIAGRAM|UML_CLASS|UML_SEQUENCE|FLOWCHART|ARCHITECTURE"
        string definition
        string projectId FK
        string createdById FK
        string organizationId FK "nullable"
        datetime createdAt
        datetime updatedAt
    }

    Export {
        string id PK
        enum format "PDF|DOCX|JSON|MARKDOWN|HTML"
        enum status "PENDING|PROCESSING|COMPLETED|FAILED"
        string projectId FK
        string createdById FK
        datetime createdAt
    }

    Notification {
        string id PK
        enum type "REQUIREMENT_UPDATE|DOCUMENT_SHARED|PROJECT_INVITE|MEETING_SUMMARY|EXPORT_READY|SYSTEM"
        string title
        string message
        string link "nullable"
        boolean read
        string userId FK
        datetime createdAt
    }

    ActivityLog {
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
        string documentId FK "nullable"
        string requirementId FK "nullable"
        string authorId FK
        datetime createdAt
        datetime updatedAt
    }

    Session {
        string id PK
        string userId FK
        string token UK
        string userAgent "nullable"
        string ipAddress "nullable"
        datetime expiresAt
        datetime createdAt
    }

    Template {
        string id PK
        string name
        string description "nullable"
        string category "nullable"
        string organizationId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }
```
