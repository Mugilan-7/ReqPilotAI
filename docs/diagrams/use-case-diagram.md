# Use Case Diagram — ReqPilot AI

Actors and their interactions with the system across authentication, AI analysis, voice meetings, and document management.

```mermaid
graph TD
    subgraph "ReqPilot AI System"
        UC1["Register / Log In"]
        UC2["Manage Profile"]
        UC3["Create Project"]
        UC4["Run AI Analysis"]
        UC5["Answer AI Questions"]
        UC6["View Coverage Report"]
        UC7["Start Voice Meeting"]
        UC8["View Live Transcript"]
        UC9["Generate Summary"]
        UC10["Generate Documents"]
        UC11["Export Documents"]
        UC12["View Dashboard"]
    end

    subgraph "Actors"
        A1["Business Analyst"]
        A2["Product Manager"]
        A3["Developer"]
        A4["QA Engineer"]
        A5["Stakeholder"]
    end

    A1 --- UC1
    A1 --- UC2
    A1 --- UC3
    A1 --- UC4
    A1 --- UC5
    A1 --- UC6
    A1 --- UC7
    A1 --- UC8
    A1 --- UC9
    A1 --- UC10
    A1 --- UC11
    A1 --- UC12

    A2 --- UC1
    A2 --- UC3
    A2 --- UC4
    A2 --- UC6
    A2 --- UC10
    A2 --- UC12

    A3 --- UC1
    A3 --- UC3
    A3 --- UC7
    A3 --- UC8
    A3 --- UC10
    A3 --- UC12

    A4 --- UC1
    A4 --- UC9
    A4 --- UC10
    A4 --- UC11
    A4 --- UC12

    A5 --- UC1
    A5 --- UC11
    A5 --- UC12
```
