import type { PromptTemplate, ProjectContext } from '.'
import { formatProjectContext } from './context'

export const srsPrompt: PromptTemplate = {
  id: 'srs',
  label: 'Software Requirements Specification',
  description: 'Complete SRS document covering all aspects',
  systemPrompt: () =>
    `You are a requirements engineer. Generate a comprehensive Software Requirements Specification (SRS) in markdown following IEEE 830 standards.`,
  userPrompt: (ctx: ProjectContext) => `Write an SRS for:

# Project Context
${formatProjectContext(ctx)}

# Output Format
Structure with:
# Software Requirements Specification
## 1. Introduction
### 1.1 Purpose
### 1.2 Scope
### 1.3 Definitions
### 1.4 References
### 1.5 Overview

## 2. Overall Description
### 2.1 Product Perspective
### 2.2 User Characteristics
### 2.3 Assumptions & Dependencies

## 3. System Features
Numbered feature list with descriptions and priorities.

## 4. External Interface Requirements
### 4.1 User Interfaces
### 4.2 Hardware Interfaces
### 4.3 Software Interfaces
### 4.4 Communication Interfaces

## 5. Non-Functional Requirements
### 5.1 Performance
### 5.2 Security
### 5.3 Reliability
### 5.4 Availability
### 5.5 Scalability

## 6. Appendix`,
}
