# Activity Diagram — AI-Powered Requirements Workflow

End-to-end workflow from project idea through AI analysis, voice meetings, document generation, and delivery.

```mermaid
stateDiagram-v2
    [*] --> DescribeIdea : User has project idea

    state DescribeIdea {
        [*] --> EnterDescription
        EnterDescription --> SubmitToAnalyst
        SubmitToAnalyst --> ReceiveFirstQuestion
    }

    DescribeIdea --> AnswerQuestions : AI begins analysis

    state AnswerQuestions {
        [*] --> ReadQuestion
        ReadQuestion --> TypeAnswer
        TypeAnswer --> AIProcesses
        AIProcesses --> MoreNeeded : Next question
        AIProcesses --> AllCovered : All 9 areas covered
        MoreNeeded --> ReadQuestion
    }

    AnswerQuestions --> ReviewRequirements : Analysis complete

    state ReviewRequirements {
        [*] --> ViewCoverageGrid
        ViewCoverageGrid --> ReadIdentifiedReqs
        ReadIdentifiedReqs --> ApproveAnalysis
    }

    ReviewRequirements --> StartMeeting : Discuss with team

    state StartMeeting {
        [*] --> RequestMicrophone
        RequestMicrophone --> StartTranscription
        StartTranscription --> SpeakNaturally
        SpeakNaturally --> AIResponds
        AIResponds --> ContinueConversation : More to discuss
        AIResponds --> EndMeeting : Done
        ContinueConversation --> SpeakNaturally
    }

    StartMeeting --> GenerateSummary : Meeting ended

    state GenerateSummary {
        [*] --> CompileTranscripts
        CompileTranscripts --> CallLLM
        CallLLM --> FormatSummary
        FormatSummary --> ShowToUser
    }

    GenerateSummary --> CreateDocuments : Summary reviewed

    state CreateDocuments {
        [*] --> SelectDocumentType
        SelectDocumentType --> GenerateWithAI
        GenerateWithAI --> PreviewContent
        PreviewContent --> Satisfied : Looks good
        PreviewContent --> GenerateWithAI : Regenerate
        Satisfied --> MoreDocs : Generate another
        MoreDocs --> SelectDocumentType
        Satisfied --> AllDone : All documents ready
    }

    CreateDocuments --> ExportDeliverables : Documentation complete

    state ExportDeliverables {
        [*] --> ChooseFormat
        ChooseFormat --> ExportPDF
        ChooseFormat --> ExportDOCX
        ChooseFormat --> ExportMD
        ExportPDF --> Bundle
        ExportDOCX --> Bundle
        ExportMD --> Bundle
        Bundle --> DownloadZIP
    }

    ExportDeliverables --> [*] : Project documented
```
