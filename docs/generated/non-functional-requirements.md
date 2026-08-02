# Non-Functional Requirements

## Performance
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-001 | Initial page load (FCP) | < 2 seconds |
| NFR-002 | API response time (non-AI) | < 500ms p95 |
| NFR-003 | AI response time | < 5 seconds |
| NFR-004 | Voice transcript latency | < 500ms |
| NFR-005 | Database query time | < 100ms for indexed queries |
| NFR-006 | Build time | < 30 seconds |
| NFR-007 | Bundle size (initial JS) | < 200KB gzipped |

## Scalability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-008 | Concurrent users per instance | 100+ |
| NFR-009 | Horizontal scaling | Stateless backend, scale via load balancer |
| NFR-010 | Database connections | Connection pooling with configurable pool size |
| NFR-011 | Pagination | All list endpoints support page/limit params |

## Security
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-012 | Password hashing | bcryptjs with 12 salt rounds |
| NFR-013 | JWT token signing | HS256 with jose library |
| NFR-014 | Cookie security | httpOnly, secure, sameSite=lax |
| NFR-015 | Rate limiting | 10/min login, 5/min signup, 3/min forgot-password |
| NFR-016 | Input validation | Zod schemas on all API inputs |
| NFR-017 | SQL injection | Prevented via Prisma parameterized queries |
| NFR-018 | XSS protection | React's built-in sanitization, CSP headers |
| NFR-019 | API authentication | JWT required for all protected routes |
| NFR-020 | Environment secrets | All keys in .env, never committed |

## Reliability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-021 | Error handling | All endpoints wrapped in try/catch with structured error responses |
| NFR-022 | AI fallback | Regex-based summary when OpenAI is unavailable |
| NFR-023 | Audio cleanup | Proper disconnect of MediaStream and AudioContext on unmount |
| NFR-024 | Graceful degradation | Voice features degrade gracefully when browser APIs unavailable |
| NFR-025 | Session timeout | JWT expiry with redirect to login |

## Availability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-026 | Uptime | 99.9% for web application |
| NFR-027 | Maintenance window | < 1 hour/month, announced 48h in advance |
| NFR-028 | Database backup | Daily automated backups |
| NFR-029 | Disaster recovery | RTO < 4 hours, RPO < 24 hours |

## Usability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-030 | Accessibility | WCAG 2.1 AA compliance |
| NFR-031 | Responsive design | Desktop and tablet support |
| NFR-032 | Loading states | Skeleton/spinner for all async operations |
| NFR-033 | Error messages | User-friendly error messages with actionable guidance |
| NFR-034 | Empty states | Informative empty states with call-to-action |
| NFR-035 | Keyboard navigation | All interactive elements accessible via keyboard |

## Maintainability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-036 | Code organization | Clean Architecture with clear layer separation |
| NFR-037 | TypeScript coverage | Strict mode, no `any` types |
| NFR-038 | Linting | Zero ESLint errors |
| NFR-039 | Build verification | `npm run build` must pass before merge |
| NFR-040 | Documentation | Architecture docs, ER diagram, API docs |

## Portability
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-041 | Browser support | Chrome, Edge, Firefox (latest 2 major versions) |
| NFR-042 | Deployment targets | Vercel, Railway, Docker, bare metal |
| NFR-043 | Node.js version | 20.x LTS |
| NFR-044 | PostgreSQL version | 15+ |
