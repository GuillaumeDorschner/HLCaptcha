# DefCAPTCHA

```txt
  ____        __    ____            _       _
 |  _ \  ___ / _|  / ___|__ _ _ __ | |_ ___| |__   __ _
 | | | |/ _ \ |_  | |   / _` | '_ \| __/ __| '_ \ / _` |
 | |_| |  __/  _| | |__| (_| | |_) | || (__| | | | (_| |
 |____/ \___|_|    \____\__,_| .__/ \__\___|_| |_|\__,_|
                             |_|
```

The Captcha Labeling System is a project designed to integrate a CAPTCHA-like labeling system inspired by reCAPTCHA. Users complete annotation tasks via Label Studio, displayed in a pop-up iframe with a clean UI. The backend utilizes Label Studio and Redis for task distribution, and it aggregates annotations to compute ground truth values based on ODD consensus base on crowdfunding.

## Getting Started

Use the following command to launch all services.

```bash
sudo ./sript/lunch.sh
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

## Annotation system

```plantuml
@startuml
title Activity Diagram

start
if (Is there an active campaign?) then (no)
  stop
endif

repeat
  :Display Known Captcha;
  :User attempts to solve it;
repeat while (Known Captcha correct?) is (no)

  :Display Unknown Captcha;
  :User annotates it;
  :Store data;
stop

@enduml

```

### User penalties

:::info
All points are arbitrary and will be adjusted in the future.
:::

These penalties are calcul on the verification stage, the catpcha won't truth the annotation (unknow) if score is too low.

Maximum is 100 & Minimum is 0.

user start with 50 trust points,
If the user makes a mistake, they will lose 10 trust points (-10 points)[lost aura].
Consistent mistakes → More severe punishment (-20 points).
If the user provides a correct answer, they will gain 5 trust (+5 points).
user can't annotate anymore if he has less than 20 trust points

after a wild:
Repeated wrong answers → Temporary ban (e.g., 24 hours) + Email notification.
Excessive abuse → Permanent ban + Email notification.

## Behind the hood

The current architecture is as follows:

![alt text](./Doc/architecture.png)

### Class diagram

GroundTruth is the mother class and for all the data will be overchange in dauther class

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
  #class GroundTruth {
    + fetchUnverifiedWithThresholdData(): void
    + computeGroundTruth(): void
    + computeAveraging(): void
    + detectOOD(): void
    + storeGroundTruth(): void
  }

  class ComputerVision {
    + computeAverage(): void
  }

  class TimeSeries {
    + computeAverage(): void
  }

  class ManageCampagne {
    + CheckEndCampagne(): void
    + injectDataIntoLabelStudio(): void
    + scanNewCampagne(): void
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
GroundTruth <|-- TimeSeries
ManageCampagne --> LabelStudio : "Injects processed data"
GroundTruth --> Database : "Fetches unverified data"
GroundTruth --> Database : "Stores ground truth"
@enduml
```

### Database structure

References are stored as IDs in different databases to optimize performance with Redis.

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
      + campagne_en_cours : UUID  // References Campagne
      + score : int
  }

  entity "Campagne" as CampagneRef {
      + id : UUID  // References Campagne
      + GT : UUID[]  // References GT Tasks
      + NGT : UUID[]  // References NGT Tasks
  }
}

package MongoDB {
  entity "Campagne" as Campagne {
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

  entity "Annotation" as Annotation {
      + id : UUID
      + data : Json
      + user_id : UUID  // Link to User who made the annotation
      + task_id : UUID   // Link to Task
  }
}

User ||--o{ Annotation : creates
Campagne ||--o{ Task : contains
Task ||--o{ Annotation : has

UserRef }|..|| Campagne : references UUID
CampagneRef }|..|| Campagne : references UUID
CampagneRef }o..o| Task : GT_references UUID
CampagneRef }o..o| Task : NGT_references UUID

@enduml
```

### Sequence diagram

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

alt campagne case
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
else not campagne case
  redis -> ws : Answer No campagne
  ws -> captcha : Answer No campagne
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
  jobs -> ls : If end of campagne \n Inject Processed Data\n into Label Studio
end

@enduml
```

## GANTT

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

## Others

In the [data.md](./Doc/Data.md) you can see the data exchange in labelstudio.
cool things to read [there](./Doc/toRead.md).

TODO: Frontend bundle generated dynamically on the client side
TODO: If the frontend is still using an iframe, configure the firewall
TODO: Remove analytics
TODO: Write documentation
TODO: Implement Kubernetes deployment
TODO: Need for wss ?
