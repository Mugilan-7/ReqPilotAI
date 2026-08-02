import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const CWD = process.cwd()
const envPath = join(CWD, '.env')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const eqIdx = trimmed.indexOf('=')
    const key = trimmed.slice(0, eqIdx).trim()
    let value = trimmed.slice(eqIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = value
  }
}

interface SeedProject {
  name: string
  description: string
  requirements: {
    title: string
    description: string
    type: string
    status: string
    priority: string
  }[]
  userStories: { title: string; description: string; priority: string }[]
  acceptanceCriteria: { storyIndex: number; description: string }[]
  entities: { name: string; description: string; fields: string[] }[]
  endpoints: { method: string; path: string; description: string }[]
  risks: { title: string; description: string; severity: string; mitigation: string }[]
  futureEnhancements: { title: string; description: string; priority: string }[]
}

const USER_EMAIL = 'e2e-specs-2026@test.local'

const SKILL_SWAP: SeedProject = {
  name: 'Skill Swap Platform',
  description:
    'A community platform where users exchange skills with each other. Users create profiles, list skills they can offer and want to learn, search for matches, send swap requests, schedule sessions, and rate each other after the exchange.',
  requirements: [
    {
      title: 'User registration and authentication',
      description: 'Users can sign up with email and password and log in securely.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Skill profiles',
      description:
        'Each user maintains a profile listing skills they can offer and skills they want to learn.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Skill discovery and search',
      description: 'Users can search and filter other users by skill, location, and availability.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Swap request workflow',
      description: 'Users can send, accept, or decline skill swap requests with a message.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Scheduling and communication',
      description: 'Matched users can schedule sessions and chat about the exchange.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'MEDIUM',
    },
    {
      title: 'Reviews and ratings',
      description: 'After a swap is completed, users rate each other and leave feedback.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'MEDIUM',
    },
    {
      title: 'Performance',
      description: 'Search results and pages should load within 2 seconds for typical workloads.',
      type: 'NON_FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Data protection',
      description: 'User data must be encrypted at rest and only accessible by authorized users.',
      type: 'NON_FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Accessibility',
      description: 'The interface must be usable by people with disabilities, meeting WCAG 2.1 AA.',
      type: 'NON_FUNCTIONAL',
      status: 'APPROVED',
      priority: 'MEDIUM',
    },
  ],
  userStories: [
    {
      title: 'User creates a profile',
      description:
        'As a user, I want to create a profile with my offered and desired skills so that others can find me.',
      priority: 'HIGH',
    },
    {
      title: 'User searches for a skill',
      description:
        'As a user, I want to search for people offering a skill I want to learn so that I can find a match.',
      priority: 'HIGH',
    },
    {
      title: 'User sends a swap request',
      description:
        'As a user, I want to send a swap request to another user so that we can arrange an exchange.',
      priority: 'HIGH',
    },
    {
      title: 'User accepts a swap request',
      description:
        'As a user, I want to accept or decline swap requests so that I control my schedule.',
      priority: 'HIGH',
    },
    {
      title: 'User schedules a session',
      description:
        'As a user, I want to schedule a session with my swap partner so that we agree on a time.',
      priority: 'MEDIUM',
    },
    {
      title: 'User rates a completed swap',
      description:
        'As a user, I want to rate my swap partner after completion so that the community stays trustworthy.',
      priority: 'MEDIUM',
    },
  ],
  acceptanceCriteria: [
    {
      storyIndex: 0,
      description:
        'User can register with email and password and add at least one offered and one desired skill.',
    },
    { storyIndex: 0, description: 'Profile is visible to other users after activation.' },
    {
      storyIndex: 1,
      description: 'Search returns matching profiles sorted by relevance within 2 seconds.',
    },
    { storyIndex: 1, description: 'Results can be filtered by location and availability.' },
    {
      storyIndex: 2,
      description: 'Recipient receives a notification and can view the request details.',
    },
    { storyIndex: 2, description: 'A request cannot be sent to yourself.' },
    {
      storyIndex: 3,
      description: 'Accepting a request creates a matched exchange visible to both parties.',
    },
    { storyIndex: 4, description: 'Both users see the agreed session time and receive reminders.' },
    {
      storyIndex: 5,
      description: 'A rating of 1-5 stars and a text comment are required after completion.',
    },
  ],
  entities: [
    {
      name: 'User',
      description: 'Registered platform user',
      fields: ['id', 'name', 'email', 'passwordHash', 'location', 'availability', 'rating'],
    },
    {
      name: 'Skill',
      description: 'A skill offered or desired by a user',
      fields: ['id', 'userId', 'title', 'category', 'level', 'direction'],
    },
    {
      name: 'SwapRequest',
      description: 'A request to exchange skills',
      fields: ['id', 'senderId', 'receiverId', 'status', 'message', 'createdAt'],
    },
    {
      name: 'Session',
      description: 'Scheduled exchange session',
      fields: ['id', 'swapRequestId', 'scheduledAt', 'duration', 'link'],
    },
    {
      name: 'Review',
      description: 'Rating and feedback after a swap',
      fields: ['id', 'sessionId', 'reviewerId', 'rating', 'comment'],
    },
  ],
  endpoints: [
    { method: 'POST', path: '/api/auth/register', description: 'Register a new user' },
    { method: 'POST', path: '/api/auth/login', description: 'Log in and receive a token' },
    { method: 'GET', path: '/api/users', description: 'Search users by skill and filters' },
    { method: 'GET', path: '/api/users/:id', description: 'Get a user profile' },
    { method: 'PUT', path: '/api/users/:id/skills', description: 'Update a user skill list' },
    { method: 'POST', path: '/api/swaps', description: 'Send a swap request' },
    { method: 'PATCH', path: '/api/swaps/:id', description: 'Accept or decline a swap request' },
    { method: 'POST', path: '/api/sessions', description: 'Schedule an exchange session' },
    { method: 'POST', path: '/api/reviews', description: 'Submit a review for a completed swap' },
  ],
  risks: [
    {
      title: 'Low match density',
      description: 'Too few users in an area to make matches.',
      severity: 'HIGH',
      mitigation: 'Recommend wider radius matches and category-based matches early on.',
    },
    {
      title: 'Trust and safety',
      description: 'Users may behave inappropriately during exchanges.',
      severity: 'HIGH',
      mitigation: 'Identity verification, reviews, and moderation tools.',
    },
    {
      title: 'No-show sessions',
      description: 'Users may fail to attend scheduled sessions.',
      severity: 'MEDIUM',
      mitigation: 'Reminders, rescheduling, and rating impact.',
    },
  ],
  futureEnhancements: [
    {
      title: 'Video session integration',
      description: 'Embedded video calls for remote exchanges.',
      priority: 'MEDIUM',
    },
    {
      title: 'Gamification and badges',
      description: 'Awards and streaks for active participants.',
      priority: 'LOW',
    },
  ],
}

const LIBRARY: SeedProject = {
  name: 'Library Management System',
  description:
    'An internal system for a public library to manage books, patrons, and loans. Librarians catalog books, patrons browse the catalog and borrow or reserve books, and the system tracks due dates, fines, and returns.',
  requirements: [
    {
      title: 'Book catalog management',
      description: 'Librarians can add, update, and remove books with metadata.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Patron management',
      description: 'Library staff can register patrons and manage their membership status.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Checkout and returns',
      description: 'Books can be checked out and returned, recording the loan history.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Reservations',
      description: 'Patrons can reserve books that are currently on loan.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'MEDIUM',
    },
    {
      title: 'Fines and due dates',
      description: 'Overdue loans accrue fines and patrons are notified.',
      type: 'FUNCTIONAL',
      status: 'APPROVED',
      priority: 'MEDIUM',
    },
    {
      title: 'Availability',
      description: 'Catalog search and checkout must remain available during peak hours.',
      type: 'NON_FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
    {
      title: 'Data accuracy',
      description: 'Loan records must be consistent and auditable.',
      type: 'NON_FUNCTIONAL',
      status: 'APPROVED',
      priority: 'HIGH',
    },
  ],
  userStories: [
    {
      title: 'Librarian catalogs a book',
      description: 'As a librarian, I want to add a new book so that it appears in the catalog.',
      priority: 'HIGH',
    },
    {
      title: 'Patron searches the catalog',
      description:
        'As a patron, I want to search the catalog by title or author so that I can find a book.',
      priority: 'HIGH',
    },
    {
      title: 'Patron checks out a book',
      description: 'As a patron, I want to check out an available book so that I can take it home.',
      priority: 'HIGH',
    },
    {
      title: 'Patron returns a book',
      description: 'As a patron, I want to return a book so that my loan is closed.',
      priority: 'HIGH',
    },
    {
      title: 'Patron reserves a book',
      description: 'As a patron, I want to reserve a book that is on loan so that I get it next.',
      priority: 'MEDIUM',
    },
  ],
  acceptanceCriteria: [
    { storyIndex: 0, description: 'Book appears in catalog search immediately after being added.' },
    {
      storyIndex: 1,
      description: 'Search by title or author returns relevant results within 2 seconds.',
    },
    {
      storyIndex: 2,
      description: 'Checking out decreases available copies and records the due date.',
    },
    { storyIndex: 3, description: 'Returning a book marks it available and computes any fine.' },
    {
      storyIndex: 4,
      description: 'Reservation queues the patron and notifies them when the book is available.',
    },
  ],
  entities: [
    {
      name: 'Book',
      description: 'A catalog item',
      fields: ['id', 'isbn', 'title', 'author', 'category', 'totalCopies', 'availableCopies'],
    },
    {
      name: 'Patron',
      description: 'A library member',
      fields: ['id', 'name', 'email', 'membershipStatus'],
    },
    {
      name: 'Loan',
      description: 'A book checked out to a patron',
      fields: ['id', 'bookId', 'patronId', 'dueDate', 'returnedAt', 'fine'],
    },
    {
      name: 'Reservation',
      description: 'A hold placed on a book',
      fields: ['id', 'bookId', 'patronId', 'position', 'status'],
    },
  ],
  endpoints: [
    { method: 'POST', path: '/api/books', description: 'Add a book to the catalog' },
    { method: 'GET', path: '/api/books', description: 'Search the catalog' },
    { method: 'POST', path: '/api/patrons', description: 'Register a patron' },
    { method: 'POST', path: '/api/loans', description: 'Check out a book' },
    { method: 'PATCH', path: '/api/loans/:id/return', description: 'Return a book' },
    { method: 'POST', path: '/api/reservations', description: 'Reserve a book' },
  ],
  risks: [
    {
      title: 'Duplicate catalog entries',
      description: 'The same book may be added twice by different librarians.',
      severity: 'MEDIUM',
      mitigation: 'ISBN-based deduplication and librarian review.',
    },
    {
      title: 'Fine disputes',
      description: 'Patrons may dispute calculated fines.',
      severity: 'LOW',
      mitigation: 'Transparent loan history and staff adjustment tools.',
    },
  ],
  futureEnhancements: [
    {
      title: 'Mobile app for patrons',
      description: 'Catalog search and reservations from mobile devices.',
      priority: 'MEDIUM',
    },
  ],
}

async function main() {
  const { prisma } = await import('../src/lib/prisma')
  const { deleteProjectCascade, ensureOwnerMembership } = await import('../src/lib/membership')
  const db = prisma as unknown as {
    project: {
      findMany(args: Record<string, unknown>): Promise<{ id: string }[]>
      create(args: Record<string, unknown>): Promise<{ id: string; name: string }>
    }
    user: {
      findFirst(
        args: Record<string, unknown>,
      ): Promise<{ id: string; organizationId: string | null } | null>
    }
    requirement: { create(args: Record<string, unknown>): Promise<{ id: string }> }
    userStory: { create(args: Record<string, unknown>): Promise<{ id: string }> }
    acceptanceCriterion: { create(args: Record<string, unknown>): Promise<unknown> }
    databaseEntity: { create(args: Record<string, unknown>): Promise<unknown> }
    aPIEndpoint: { create(args: Record<string, unknown>): Promise<unknown> }
    risk: { create(args: Record<string, unknown>): Promise<unknown> }
    futureEnhancement: { create(args: Record<string, unknown>): Promise<unknown> }
    $disconnect(): Promise<void>
  }

  const user = await db.user.findFirst({ where: { email: USER_EMAIL } })
  if (!user) {
    console.error(`Test user not found: ${USER_EMAIL}`)
    process.exit(1)
  }

  const seedProjects = [SKILL_SWAP, LIBRARY]

  for (const seed of seedProjects) {
    const existing = await db.project.findMany({ where: { name: seed.name } })
    for (const p of existing) {
      await deleteProjectCascade(p.id)
      console.log(`removed existing project: ${seed.name} (${p.id})`)
    }

    const project = await db.project.create({
      data: {
        name: seed.name,
        description: seed.description,
        status: 'ACTIVE',
        priority: 'MEDIUM',
        progress: 0,
        organizationId: user.organizationId,
        ownerId: user.id,
      },
    })
    console.log(`created project: ${project.id} (${seed.name})`)

    await ensureOwnerMembership(project.id, user.id)
    console.log('  owner membership ensured')

    for (const r of seed.requirements) {
      await db.requirement.create({
        data: { projectId: project.id, ...r, createdById: user.id },
      })
    }
    console.log(`  requirements: ${seed.requirements.length}`)

    const storyIds: string[] = []
    for (const s of seed.userStories) {
      const created = await db.userStory.create({
        data: { projectId: project.id, ...s, createdById: user.id },
      })
      storyIds.push(created.id)
    }
    for (const ac of seed.acceptanceCriteria) {
      await db.acceptanceCriterion.create({
        data: {
          projectId: project.id,
          description: ac.description,
          userStoryId: storyIds[ac.storyIndex] ?? null,
          createdById: user.id,
        },
      })
    }
    console.log(
      `  user stories: ${storyIds.length}, acceptance criteria: ${seed.acceptanceCriteria.length}`,
    )

    for (const e of seed.entities) {
      await db.databaseEntity.create({
        data: { projectId: project.id, ...e, createdById: user.id },
      })
    }
    console.log(`  entities: ${seed.entities.length}`)

    for (const api of seed.endpoints) {
      await db.aPIEndpoint.create({
        data: { projectId: project.id, ...api, createdById: user.id },
      })
    }
    console.log(`  api endpoints: ${seed.endpoints.length}`)

    for (const risk of seed.risks) {
      await db.risk.create({ data: { projectId: project.id, ...risk, createdById: user.id } })
    }
    console.log(`  risks: ${seed.risks.length}`)

    for (const fe of seed.futureEnhancements) {
      await db.futureEnhancement.create({
        data: { projectId: project.id, ...fe, createdById: user.id },
      })
    }
    console.log(`  future enhancements: ${seed.futureEnhancements.length}`)
  }

  await db.$disconnect()
  console.log('\nSEED COMPLETE')
  process.exit(0)
}

main().catch((err) => {
  console.error('seed failed:', err)
  process.exit(1)
})
