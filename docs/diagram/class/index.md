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
