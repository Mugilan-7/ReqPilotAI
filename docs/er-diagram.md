# Database ER Diagram

```mermaid
erDiagram
    Organization ||--o{ User : has
    Organization ||--o{ Project : owns
    Organization ||--o{ Template : defines
    Organization ||--o{ Document : stores
    Organization ||--o{ Conversation : contains
    Organization ||--o{ Meeting : schedules
    Organization ||--o{ Diagram : visualizes

    User ||--o{ Project : "owns (ProjectOwner)"
    User }o--o{ Project : "assigned (AssignedUsers)"
    User ||--o{ Conversation : starts
    User ||--o{ Document : creates
    User ||--o{ Meeting : hosts
    User ||--o{ Diagram : designs
    User ||--o{ Export : requests
    User ||--o{ Notification : receives
    User ||--o{ ActivityLog : performs
    User ||--o{ Requirement : "creates (CreatedRequirements)"
    User ||--o{ Template : "creates"
    User ||--o{ Comment : writes
    User ||--o{ DocumentVersion : authors
    User ||--o{ DocumentShareLink : generates
    User ||--o{ Session : logs

    Project ||--o{ Requirement : contains
    Project ||--o{ Document : includes
    Project ||--o{ Conversation : has
    Project ||--o{ Meeting : schedules
    Project ||--o{ Diagram : contains
    Project ||--o{ Export : generates
    Project ||--o{ ActivityLog : tracks
    Project }o--|| Template : "based_on"

    Requirement ||--o{ Requirement : "parent_child"
    Requirement ||--o{ Comment : discusses

    Conversation ||--o{ Message : contains

    Document ||--o{ DocumentVersion : versions
    Document ||--o{ DocumentShareLink : shares

    Meeting ||--o{ MeetingTranscript : records

    Template ||--o{ Project : scaffolds
```

## Legend

| Relationship | Meaning |
|---|---|
| `||--o{` | One-to-Many (optional child) |
| `||--||` | One-to-One |
| `}o--o{` | Many-to-Many |
| `||--o|` | One-to-One (optional) |
| `||--o{` | One-to-Many (required child) |
| `o{--o{` | Many-to-Many (optional both sides) |
