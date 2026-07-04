import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const analystResponses = [
  `Based on the requirements gathered so far, I'd recommend structuring this into the following key areas:

1. **Core Functionality**
   - User authentication and authorization
   - Role-based access control
   - Data persistence layer

2. **Business Logic**
   - Workflow automation
   - Notification system
   - Reporting and analytics

3. **Technical Requirements**
   - API design (RESTful)
   - Database schema optimization
   - Caching strategy

> **Next step**: Would you like me to elaborate on any of these areas?`,

  `Great question. Let me break down the key considerations:

## Stakeholder Needs

| Stakeholder | Primary Need | Priority |
|-------------|-------------|----------|
| End Users | Intuitive interface | High |
| Admins | Configuration control | High |
| Management | Reporting | Medium |

## Risk Assessment

- **Data migration** — requires careful planning
- **Third-party integrations** — potential compatibility issues
- **Scalability** — horizontal scaling needed for peak loads

\`\`\`
Recommendation: Start with a proof-of-concept
focusing on the core workflow before expanding.
\`\`\`

Would you like me to dive deeper into any specific area?`,

  `I've analyzed the project context and here's what I recommend:

## 1. Problem Statement
Define the core problem you're solving and validate it with user research.

## 2. Solution Architecture

\`\`\`mermaid
flowchart LR
    A[User Input] --> B[Processing Layer]
    B --> C[Business Logic]
    C --> D[Data Store]
    D --> E[Output]
\`\`\`

## 3. Success Metrics

- **Performance**: Response time under 200ms
- **Reliability**: 99.9% uptime
- **Adoption**: 80% user adoption within 3 months

> 💡 **Tip**: Consider starting with a minimal viable product to validate assumptions quickly.

What area would you like to explore further?`,

  `Let me suggest a structured approach to this analysis:

## Current State Assessment
1. Review existing documentation and workflows
2. Identify pain points and bottlenecks
3. Gather stakeholder feedback

## Proposed Solution
- Implement a modular architecture
- Use event-driven design for scalability
- Adopt API-first development strategy

\`\`\`typescript
interface BusinessRequirement {
  id: string
  title: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  stakeholders: string[]
  acceptanceCriteria: string[]
}
\`\`\`

## Expected Outcomes
✨ Reduced development time by 40%
📈 Improved stakeholder satisfaction
🔍 Better traceability of requirements

Would you like me to create a detailed specification for any of these points?`,

  `Here's my analysis of the best practices for this scenario:

## Key Recommendations

1. **Requirements Traceability**
   - Link every requirement to a business goal
   - Maintain a clear hierarchy of needs

2. **Stakeholder Communication**
   \`\`\`
   Weekly sync meetings
   Shared documentation hub
   Feedback loops with prototyping
   \`\`\`

3. **Quality Assurance**
   - Define acceptance criteria upfront
   - Implement automated testing
   - Regular review cycles

## Common Pitfalls to Avoid

| Pitfall | Solution |
|---------|----------|
| Scope creep | Clear MVP definition |
| Siloed teams | Cross-functional collaboration |
| Technical debt | Regular refactoring sprints |

> **Question for you**: What's the primary challenge you're facing with this project?`,
]

const analystQuestions = [
  'What specific business problem are you trying to solve?',
  'Who are the primary stakeholders for this project?',
  'What is the expected timeline for delivery?',
  'Do you have any existing systems that need to be integrated?',
  'What are the key success metrics for this project?',
  'Are there any regulatory or compliance requirements?',
  'What is the budget range for this initiative?',
  'How many users will be using the system?',
  'What are the main pain points with your current process?',
  'Would you like to start with a requirements gathering template?',
]

const unhelpful = [
  "I'm not sure I understand the full context. Could you provide more details about the project?",
  "That's an interesting angle. Let me think about the best approach... Could you elaborate?",
  'I need a bit more information to give you a thorough analysis. What specific area are you focusing on?',
]

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params

    const messages = await prisma.message.findMany({
      where: { chatId: id },
      orderBy: { createdAt: 'asc' },
      include: {
        chat: { select: { userId: true } },
      },
    })

    if (messages.length > 0 && messages[0].chat.userId !== session.userId) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 403 })
    }

    return Response.json({ success: true, data: messages })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const { content } = await req.json()

    if (!content || !content.trim()) {
      return Response.json(
        { success: false, error: 'Message content is required' },
        { status: 400 },
      )
    }

    const chat = await prisma.chat.findFirst({
      where: { id, userId: session.userId },
    })

    if (!chat) {
      return Response.json({ success: false, error: 'Chat not found' }, { status: 404 })
    }

    const userMessage = await prisma.message.create({
      data: { role: 'user', content, chatId: id },
    })

    if (chat.title === 'New Chat') {
      const newTitle = content.length > 50 ? content.slice(0, 50) + '...' : content
      await prisma.chat.update({ where: { id }, data: { title: newTitle } })
    }

    const prevMessages = await prisma.message.findMany({
      where: { chatId: id, role: 'user' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { content: true },
    })

    const responseIndex = prevMessages.length % analystResponses.length
    const responseContent = analystResponses[responseIndex] || unhelpful[0]

    const assistantMessage = await prisma.message.create({
      data: { role: 'assistant', content: responseContent, chatId: id },
    })

    const suggestedQuestions = getSuggestedQuestions(prevMessages.length)

    return Response.json({
      success: true,
      data: {
        userMessage,
        assistantMessage,
        suggestedQuestions,
      },
    })
  } catch {
    return Response.json({ success: false, error: 'Failed to send message' }, { status: 500 })
  }
}

function getSuggestedQuestions(messageCount: number) {
  const shuffled = [...analystQuestions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(3 + messageCount, 5))
}
