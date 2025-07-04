# Technical Design System

This document provides an in-depth overview of the Captcha Labeling System architecture, workflows, and data models. It complements the root README by detailing UML diagrams, data flows, and design rationale.

## Architecture Overview

<!-- TODO: make the diagram into plantuml -->

Behind the hood the current architecture is as follows:

![Detailed Architecture](./architecture.png)

- **Frontend:** React popup with shadcn/ui, connects via WebSocket
- **MITM Server:** Express router with JWT/OIDC authentication
- **Redis:** Manages real-time tasks and user state
- **MongoDB:** Stores annotations and campaign data
- **Label Studio:** Annotation UI embedded in React
- **Jobs:** Python workers for ground truth and data sync
- **Kubernetes:** Deploys all services securely with Helm

## Annotation Activity Diagram

Shows the user flow for solving and submitting CAPTCHA tasks.

```plantuml
@startuml
title Activity Diagram

start
if (No active campaign?) then (yes)
  stop
endif

if (Grounth Truth in campaign?) then (Yes)
  repeat
    :Display Known CAPTCHA;
    :User attempts to solve it;
  repeat while (Known CAPTCHA verification correct?) is (no)
endif

:Display Unknown CAPTCHA;
:User annotates task;
:Store annotation;
stop
@enduml
```

### User penalties

> [!INFO]
> All points are arbitrary and will be adjusted in the future.

These penalties are calculated at the verification stage, the CAPTCHA won't truth the annotation (unknown) if score is too low < 20 points.

Maximum is 100 & Minimum is 0.

Users start with 50 trust points,
If the user makes a mistake, they will lose 10 trust points (-10 points).
If the user provides a correct answer, they will gain 5 trust (+5 points).
user can't annotate anymore if he has less than 20 trust points

after a while:
Repeated wrong answers → Temporary ban (e.g., 24 hours) + Email notification.
Excessive abuse → Permanent ban + Email notification.

### Class diagram

<!-- TODO: end the class -->

Describes the main classes and their roles in the system. The GroundTruth is the mother class and for all the data will be overchange in child class.

```plantuml
@startuml
' hide the spot
' hide circle


' avoid problems with angled crows feet
skinparam linetype ortho
title Class Diagram

package "Frontend" as front {
  class Captcha {
    + isOpen: boolean
    + loading: boolean
    + project: number | null
    + task: number | null
    + error: string | null
    + ws: WebSocket | null
    + initCaptcha(): void
    + handleWebSocketMessage(event): void
    + handleWebSocketError(err): void
  }
}

package "Backend" as  back {
  class MITM {
    + fetchTaskFromRedis(): String
    + sendTaskToFrontend(): void
    + verifyAnnotation(): boolean
    + storeResponse(): void
  }

  class WebSocketManager {
    + onMessage(event): void
    + send(event, data): void
  }

  class RedisHandler {
    + store(key, value): void
    + fetch(key): Json
  }

  class TaskManager {
    + assignTask(user): Task
    + storeResult(result): void
  }

  class VerificationManager {
    + assignTask(user): Task
    + storeResult(result): void
  }

  class Database {
    + store(): void
    + fetch(): Json
  }

  class LabelStudio {
    + fetchTaskData(): JSON
    + injectProcessedData(): void
  }
}

package "Jobs (Python)" as jobs {

  class ManageProject {
    + CheckEndProject(): void
    + injectDataIntoLabelStudio(): void
    + scanNewProject(): void
  }
}

package "Consensus Engine" as Consensus {
    abstract class GroundTruth {
        + compute_gt(): string
        + verify_gt(): boolean
        + convert_to_json(): string
        + convert_to_df(): pd.DataFrame
    }

    class ComputerVision {
        + compute_gt(): string
        + verify_gt(): boolean
    }

    class ObjectDetection {
        + compute_gt(): string
        + verify_gt(): boolean
        - to_dataframe(annotation_data: dict | list, annotation_type: str): pd.DataFrame
        - clusteriseInSpace(df: pd.DataFrame): pd.DataFrame
        - filterLabelsPerCluster(df: pd.DataFrame): pd.DataFrame
        - IuOInCluster(df: pd.DataFrame): pd.DataFrame
        - filterClustersOnConsensus(df: pd.DataFrame): pd.DataFrame
        - verify_annotations(gt_df: pd.DataFrame, user_df: pd.DataFrame, iou_threshold: float = 0.6): boolean
        - compute_iou(box_a: tuple, box_b: tuple): float
        - getBoundingBox(df: pd.DataFrame, method: string = "median"): pd.DataFrame
        - generate_json(df: pd.DataFrame): dict
    }

    class SemanticSegmentation {
        + compute_gt(): string
        + verify_gt(): boolean
    }

    class ImageClassification {
        + compute_gt(): string
        + verify_gt(): boolean
    }

    class TimesSeries {
        + computeAverage(): void
    }

    class Forecasting {
        + compute_gt(): string
        + verify_gt(): boolean
    }
}


front -r[hidden]-> back
back -r[hidden]-> jobs

MITM -d[hidden]-> WebSocketManager
MITM -d[hidden]-> RedisHandler
MITM -d[hidden]-> TaskManager
MITM -d[hidden]-> VerificationManager
MITM -d[hidden]-> Database
MITM -d[hidden]-> LabelStudio


Captcha --> WebSocketManager : "Communicates"
Captcha --> MITM : "Requests task"
WebSocketManager --> MITM : "Sends events"
MITM --> RedisHandler : "Fetches task"
RedisHandler --> MITM : "Returns task"
MITM --> Captcha : "Sends task"
MITM --> Database : "Stores response"
MITM --> VerificationManager : "Validates annotation"
VerificationManager --> Database : "Stores verified data"

GroundTruth <|-- ComputerVision
ComputerVision <|-- ObjectDetection
ComputerVision <|-- SemanticSegmentation
ComputerVision <|-- ImageClassification
GroundTruth <|-- TimesSeries
TimesSeries <|-- Forecasting
@enduml
```

### Database structure

Visualizes how data is stored and linked in Redis and MongoDB. References are stored as IDs in different databases to optimize performance with Redis.

```plantuml
@startuml
title Database Schema Diagram
' hide the spot
' hide circle

' avoid problems with angled crows feet
skinparam linetype ortho

package Redis {
  entity "User" as UserRef {
      + id : UUID [OIDC]
      + session : String [JWT]
      + step : String
      + project_en_cours : UUID  // References Projects
      + score : int
  }

  entity "setProject" as SetProject {
      + id : UUID
  }

  entity "Project" as ProjectRef {
      + id : UUID  // References Projects
      + GT : UUID[]  // References GT Tasks
      + NGT : UUID[]  // References NGT Tasks
  }
}

package MongoDB {
  entity "Project" as Project {
      + id : UUID
      + title : String
      + description : String
      + label_config : XML
      + tasks : UUID[]       // Array of Task UUIDs
      + GTtasks : UUID[]     // Array of GT Task UUIDs
      + expert_instruction : String
      + show_instruction : bool
      + show_skip_button : bool
      + enable_empty_annotation : bool
      + show_annotation_history : bool
      + reveal_preannotation_interactively : bool
      + show_collab_predictions : bool
      + maximum_annotations : int
      + color : String
      + control_weights : Json
  }

  entity "User" as User {
      + id : UUID
      + score : int
      + tasks : UUID[]  // User's assigned tasks
  }

  entity "Task" as Task {
      + id : UUID
      + lead_time : time
      + result : Json
      + draft_id : int
      + parent_prediction : UUID
      + parent_annotation : UUID
      + started_at : ISODate
      + unique_id : UUID
      + project : UUID
      + annotations : UUID[]  // References to Annotation UUIDs
  }
}

SetProject ||--o{ ProjectRef : ID
User ||--o{ Task : parent_annotation
Project ||--o{ Task : contains

UserRef }|..|| Project : project_en_cours
ProjectRef }|..|| Project : references UUID
ProjectRef }o..o| Task : GT_references UUID
ProjectRef }o..o| Task : NGT_references UUID

@enduml
```

### Sequence diagram

Step-by-step flow of a user annotation, from task to storage.

```plantuml
@startuml
title Sequence Diagram
participant "User" as user
participant "Captcha" as captcha
participant "Api" as api
participant "WebSocket" as ws
participant "Task" as task
participant " Verification" as verif
participant "Redis" as redis
participant "MongoDB" as mongo
participant "Python Jobs" as jobs
participant "Label Studio" as ls

user -> captcha : Open captcha
captcha -> captcha : init CAPTCHA
captcha -> ws : Connect to WebSocket
ws -> redis : Add client to clients list

alt project case
  alt Step = none
    ws -> task : handleInitCaptcha(ws, data)
    task -> ws : Assign Task
    ws -> redis : Store Step = verif
    ws -> captcha : send next task
  else Step = verif
    api -> task : CatchPostCaptcha(ws, data)
    task -> verif : Verify Annotation
    verif -> jobs : Verify Annotation
    jobs -> verif : Result (good/bad)
    verif -> task : Result (good/bad)
    task -> redis : Store Step = gt
    task -> ws : send next task
    ws -> captcha : send next task
  else Step = gt
    api -> task : CatchPostCaptcha(ws, data)
    task -> mongo : Store data
  end
  ws -> redis : Fetch GT Task
  redis -> ws : Answer
  ws -> captcha : Answer task & project
  captcha -> captcha : Open
else not project case
  redis -> ws : Answer No project
  ws -> captcha : Answer No project
end

alt Iframe process
  captcha -> api : Fetch Labeling Interface
  api -> ls : Fetch Labeling Interface
  ls -> api : Send Task Data (Jquery and data)
  api -> captcha : Send Task Data \n (Jquery and data)
  captcha -> captcha: Creation Labeling interface
  user -> captcha : Completes Task
  captcha -> api : Submit Response
end

api -> mongo : Store Response
ws -> captcha : sendMessage(ws, 'captcha_complete', status='done')
captcha -> captcha : Close CAPTCHA
ws -> ws : handleDisconnection(ws)
ws -> redis : Remove client from list

alt GT calculation
  jobs -> mongo : Fetch Not Ground Truth Data
  mongo -> jobs : Return Data
  jobs -> jobs : Compute Data (OOD & Averaging)
  jobs -> mongo : Store Computed Results \n into GT
  jobs -> ls : If end of project \n Inject Processed Data\n into Label Studio
end

@enduml
```

## GANTT

Project timeline split into phases with tasks and durations.

```plantuml
@startgantt
title Gantt Chart
' saturday are closed
' sunday are closed
projectscale weekly

Project starts 2025-02-03
-- Phase 1: Research & Analysis --
  [State of the Art] lasts 20 days
  [Define & understand project] starts at [State of the Art]'s start and lasts 1 days
  then [Read Label Studio documentation] lasts 5 days
  then [Analyze expected outputs and scoring] lasts 2 days
  then [Study communications with Wireshark] lasts 5 days
  then [Study competitors' labeling methods] lasts 7 days

--Phase 2: POC Development --
  then [POC Development] lasts 155 days
  [Set up Development Structure] starts at [POC Development]'s start and lasts 7 days
    then [Configure Label Studio with Docker Compose] lasts 1 days
    [Configure Redis and the temporary database] starts at [Set up Development Structure]'s end and requires 1 days
  then [Create Schemas] lasts 3 days
  then [Develop Initial Frontend Prototype] lasts 2 days
    then [Create a Shadcn/ui modal with an iFrame] lasts 1 days
    then [Manage communication between frontend and MITM Server] lasts 10 days
    then [Handle states and user interface] lasts 1 days
  then [Develop the MITM Server] lasts 22 days
    then [Create the Express server] lasts 10 days
    then [Manage OpenID Connect authentication] lasts 5 days
    then [Handle requests and responses with Label Studio] lasts 7 days
    then [Perform basic unit tests] lasts 5 days
  then [Develop Job Functions] lasts 40 days
    [Create jobs for Computer Vision (classification & boxes)] starts at [Develop Job Functions]'s start and lasts 10 days
    then [Define input/output schemas] lasts 5 days
    then [Develop API calls to Label Studio] lasts 10 days
    then [Perform unit tests] lasts 5 days
    then [Optimize and refactor the code] lasts 10 days

-- Phase 3: Testing --
  then [Testing] lasts 20 days
  [Technical tests on MITM Server] starts at [Testing]'s start and lasts 10 days
  then [User tests to validate CAPTCHA] lasts 10 days


-- Phase 4: Migration to Kubernetes --
  then [Set up secrets and volumes] lasts 10 days
  then [Create deployment for Label Studio, MITM, Jobs, Redis, and DB on Kubernetes] lasts 20 days
  then [Write Helm manifests] lasts 10 days
  then [Deploy Kubernetes on Kind] lasts 10 days
  then [Load testing and bug fixes] lasts 10 days

-- Phase 5 Documentation --
[Ongoing technical documentation] starts at [Analyze expected outputs and scoring]'s end
[Ongoing technical documentation] ends at [Load testing and bug fixes]'s end

-- Phase 6: Finalization and Open Source --
  then [Prepare for open-source release] lasts 35 days
  [Code review and improvements] starts at [Prepare for open-source release]'s start and lasts 10 days
  then [Fix final bugs] lasts 10 days
  then [Write open-source documentation] lasts 10 days
  then [Publish and release the project] lasts 5 days
@endgantt
```

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
