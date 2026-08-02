export const COLLECTIONS: Record<string, string> = {
  user: 'users',
  session: 'sessions',
  organization: 'organizations',
  project: 'projects',
  projectMember: 'project_members',
  invitation: 'invitations',
  requirement: 'requirements',
  specification: 'specifications',
  userStory: 'user_stories',
  acceptanceCriterion: 'acceptance_criteria',
  databaseEntity: 'database_entities',
  aPIEndpoint: 'api_endpoints',
  risk: 'risks',
  futureEnhancement: 'future_enhancements',
  template: 'templates',
  conversation: 'conversations',
  message: 'messages',
  requirementAnalysis: 'requirement_analyses',
  analysisMessage: 'analysis_messages',
  document: 'documents',
  documentVersion: 'document_versions',
  documentShareLink: 'document_share_links',
  diagram: 'diagrams',
  meeting: 'meetings',
  meetingTranscript: 'meeting_transcripts',
  export: 'exports',
  notification: 'notifications',
  activityLog: 'activity_logs',
  comment: 'comments',
}

export interface RelationDef {
  collection: string
  foreignKey: string
  isArray?: boolean
  mapFromDocId?: boolean
}

export const RELATIONS: Record<string, Record<string, RelationDef>> = {
  user: {
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
    sessions: { collection: 'sessions', foreignKey: 'userId', isArray: true },
    ownedProjects: { collection: 'projects', foreignKey: 'ownerId', isArray: true },
    documents: { collection: 'documents', foreignKey: 'createdById', isArray: true },
    meetings: { collection: 'meetings', foreignKey: 'userId', isArray: true },
    conversations: { collection: 'conversations', foreignKey: 'userId', isArray: true },
    activityLogs: { collection: 'activity_logs', foreignKey: 'userId', isArray: true },
  },
  session: {
    user: { collection: 'users', foreignKey: 'userId' },
  },
  project: {
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
    owner: { collection: 'users', foreignKey: 'ownerId' },
    template: { collection: 'templates', foreignKey: 'templateId' },
    projectMembers: { collection: 'project_members', foreignKey: 'projectId', isArray: true },
    members: { collection: 'project_members', foreignKey: 'projectId', isArray: true },
    requirements: { collection: 'requirements', foreignKey: 'projectId', isArray: true },
    specifications: { collection: 'specifications', foreignKey: 'projectId', isArray: true },
    documents: { collection: 'documents', foreignKey: 'projectId', isArray: true },
    conversations: { collection: 'conversations', foreignKey: 'projectId', isArray: true },
    meetings: { collection: 'meetings', foreignKey: 'projectId', isArray: true },
    diagrams: { collection: 'diagrams', foreignKey: 'projectId', isArray: true },
    exports: { collection: 'exports', foreignKey: 'projectId', isArray: true },
    activityLogs: { collection: 'activity_logs', foreignKey: 'projectId', isArray: true },
    userStories: { collection: 'user_stories', foreignKey: 'projectId', isArray: true },
    acceptanceCriteria: {
      collection: 'acceptance_criteria',
      foreignKey: 'projectId',
      isArray: true,
    },
    databaseEntities: { collection: 'database_entities', foreignKey: 'projectId', isArray: true },
    apiEndpoints: { collection: 'api_endpoints', foreignKey: 'projectId', isArray: true },
    risks: { collection: 'risks', foreignKey: 'projectId', isArray: true },
    futureEnhancements: {
      collection: 'future_enhancements',
      foreignKey: 'projectId',
      isArray: true,
    },
    analysisSessions: {
      collection: 'requirement_analyses',
      foreignKey: 'projectId',
      isArray: true,
    },
  },
  projectMember: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'userId' },
  },
  invitation: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    invitedBy: { collection: 'users', foreignKey: 'invitedBy' },
  },
  requirement: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
    parent: { collection: 'requirements', foreignKey: 'parentId' },
    children: { collection: 'requirements', foreignKey: 'parentId', isArray: true },
    comments: { collection: 'comments', foreignKey: 'requirementId', isArray: true },
  },
  specification: {
    project: { collection: 'projects', foreignKey: 'projectId' },
  },
  userStory: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  acceptanceCriterion: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  databaseEntity: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  aPIEndpoint: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  risk: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  futureEnhancement: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'createdById' },
  },
  template: {
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
  },
  conversation: {
    user: { collection: 'users', foreignKey: 'userId' },
    project: { collection: 'projects', foreignKey: 'projectId' },
    messages: { collection: 'messages', foreignKey: 'conversationId', isArray: true },
  },
  message: {
    conversation: { collection: 'conversations', foreignKey: 'conversationId' },
  },
  requirementAnalysis: {
    user: { collection: 'users', foreignKey: 'userId' },
    project: { collection: 'projects', foreignKey: 'projectId' },
    messages: { collection: 'analysis_messages', foreignKey: 'analysisId', isArray: true },
  },
  analysisMessage: {
    analysis: { collection: 'requirement_analyses', foreignKey: 'analysisId' },
  },
  document: {
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
    project: { collection: 'projects', foreignKey: 'projectId' },
    versions: { collection: 'document_versions', foreignKey: 'documentId', isArray: true },
    shareLinks: { collection: 'document_share_links', foreignKey: 'documentId', isArray: true },
  },
  documentVersion: {
    document: { collection: 'documents', foreignKey: 'documentId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
  },
  documentShareLink: {
    document: { collection: 'documents', foreignKey: 'documentId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
  },
  diagram: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
  },
  meeting: {
    user: { collection: 'users', foreignKey: 'userId' },
    project: { collection: 'projects', foreignKey: 'projectId' },
    organization: { collection: 'organizations', foreignKey: 'organizationId' },
    transcripts: { collection: 'meeting_transcripts', foreignKey: 'meetingId', isArray: true },
  },
  meetingTranscript: {
    meeting: { collection: 'meetings', foreignKey: 'meetingId' },
  },
  export: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    createdBy: { collection: 'users', foreignKey: 'createdById' },
  },
  notification: {
    user: { collection: 'users', foreignKey: 'userId' },
  },
  activityLog: {
    project: { collection: 'projects', foreignKey: 'projectId' },
    user: { collection: 'users', foreignKey: 'userId' },
  },
  comment: {
    requirement: { collection: 'requirements', foreignKey: 'requirementId' },
    author: { collection: 'users', foreignKey: 'authorId' },
  },
}
