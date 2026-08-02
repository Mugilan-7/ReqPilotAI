# Class Diagram — ReqPilot AI Backend

UML Class diagram showing the Clean Architecture backend with Controllers, Services, Repositories, Middlewares, and Domain models.

```mermaid
classDiagram
    class App {
        +Express app
        +setupMiddleware()
        +setupRoutes()
        +setupErrorHandling()
        +listen(port)
    }

    class AuthController {
        +register(req, res, next)
        +login(req, res, next)
        +googleLogin(req, res, next)
        +logout(req, res, next)
        +getProfile(req, res, next)
        +updateProfile(req, res, next)
        +forgotPassword(req, res, next)
        +resetPassword(req, res, next)
        +listSessions(req, res, next)
        +revokeSession(req, res, next)
    }

    class AnalystController {
        +startAnalysis(req, res, next)
        +answerQuestion(req, res, next)
        +getAnalysis(req, res, next)
        +listAnalyses(req, res, next)
    }

    class MeetingController {
        +list(req, res, next)
        +getById(req, res, next)
        +create(req, res, next)
        +update(req, res, next)
        +delete(req, res, next)
        +getTranscripts(req, res, next)
        +addTranscript(req, res, next)
    }

    class DocumentController {
        +list(req, res, next)
        +getById(req, res, next)
        +create(req, res, next)
        +update(req, res, next)
        +delete(req, res, next)
        +share(req, res, next)
        +revokeShare(req, res, next)
        +getVersions(req, res, next)
    }

    class AuthService {
        +register(data)
        +login(email, password)
        +googleLogin(googleData)
        +logout(userId, sessionId)
        +getProfile(userId)
        +updateProfile(userId, data)
        +forgotPassword(email)
        +resetPassword(token, password)
        +listSessions(userId)
        +revokeSession(userId, sessionId)
        -generateToken(payload)
        -verifyToken(token)
        -hashPassword(password)
        -comparePassword(password, hash)
    }

    class AnalystService {
        +startAnalysis(userId, data)
        +answerQuestion(analysisId, userId, answer)
        +getAnalysis(analysisId, userId)
        +listAnalyses(userId, page, limit)
        -buildPrompt(idea)
        -parseResponse(response)
        -deduplicateRequirements(reqs)
    }

    class MeetingService {
        +list(query)
        +getById(id, userId)
        +create(data)
        +update(id, data)
        +delete(id, userId)
        +getTranscripts(meetingId)
        +addTranscript(meetingId, data)
    }

    class LlmProvider {
        <<interface>>
        +name
        +generate(messages, options)
    }

    class OpenAIProvider {
        +name
        +client
        +generate(messages, options)
    }

    class GeminiProvider {
        +name
        +generate(messages, options)
    }

    class AuthRepository {
        +createUser(data)
        +findByEmail(email)
        +findById(id)
        +updateUser(id, data)
        +createSession(data)
        +findSession(token)
        +revokeSession(id)
        +listSessions(userId)
    }

    class AnalystRepository {
        +create(data)
        +findById(id)
        +findByUser(userId, page, limit)
        +updateContext(id, context)
        +markComplete(id, summary)
        +addMessage(analysisId, data)
    }

    class MeetingRepository {
        +findMany(query)
        +findById(id)
        +create(data)
        +update(id, data)
        +delete(id)
        +findTranscripts(meetingId)
        +addTranscript(data)
    }

    class Middlewares {
        +authenticate(req, res, next)
        +authorize(...roles)
        +validate(schema, source)
        +errorHandler(err, req, res, next)
        +notFound(req, res)
    }

    class AppError {
        +message
        +statusCode
        +isOperational
    }

    class BadRequestError
    class UnauthorizedError
    class ForbiddenError
    class NotFoundError
    class ConflictError
    class RateLimitError

    AppError <|-- BadRequestError
    AppError <|-- UnauthorizedError
    AppError <|-- ForbiddenError
    AppError <|-- NotFoundError
    AppError <|-- ConflictError
    AppError <|-- RateLimitError

    App --> AuthController
    App --> AnalystController
    App --> MeetingController
    App --> DocumentController
    App --> Middlewares

    AuthController --> AuthService
    AnalystController --> AnalystService
    MeetingController --> MeetingService

    AuthService --> AuthRepository
    AnalystService --> AnalystRepository
    MeetingService --> MeetingRepository
    AnalystService --> LlmProvider

    LlmProvider <|-- OpenAIProvider
    LlmProvider <|-- GeminiProvider

    AuthService --> AppError
    AnalystService --> AppError
    MeetingService --> AppError
```
