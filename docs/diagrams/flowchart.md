# Flowchart — AI Document Generation Flow

Document generation and export flow from project idea to downloadable markdown files via reusable AI prompt templates.

```mermaid
flowchart TD
    Start([User needs documentation]) --> ChooseGen{Generate how?}

    ChooseGen -->|Single document| Single[Click "AI Generate" on card]
    ChooseGen -->|All documents| All[Click "Generate All with AI"]

    Single --> CheckType{Document type?}
    CheckType -->|Has prompt template| Template[Load prompt from src/lib/prompts/]
    CheckType -->|No template| Error[Show "Unknown type" error]

    All --> LoadAll[Load all 18 prompt templates]

    Template --> BuildCtx[Build ProjectContext]
    BuildCtx --> CallOpenAI[POST /api/documents/generate]

    LoadAll --> Loop[For each prompt template]
    Loop --> BuildCtx

    CallOpenAI --> OpenAI_Process[OpenAI chat.completions.create]
    OpenAI_Process --> Response{Response valid?}

    Response -->|Yes| Parse[Extract markdown content]
    Response -->|No| Retry[Show error, allow retry]

    Parse --> Store[Add to generatedDocs state]
    Store --> ShowPreview[Preview & Download buttons appear]

    ShowPreview --> Action{User action}

    Action -->|Preview| Modal[Open preview modal]
    Modal --> ModalAction{In modal}
    ModalAction -->|Download MD| Download[Download .md file]
    ModalAction -->|Close| CloseModal[Close modal]

    Action -->|Download MD| Download
    Action -->|Generate more| ChooseGen

    Download --> Done([Document saved])

    Loop --> NextType{More types?}
    NextType -->|Yes| Loop
    NextType -->|No| AllDone[All documents generated]

    AllDone --> BulkActions{Bulk action?}
    BulkActions -->|Export ZIP| Zip[JSZip all documents]
    Zip --> ZipDownload[Download reqpilot-ai-specs.zip]
    BulkActions -->|No| Done

    ZipDownload --> Done
```
