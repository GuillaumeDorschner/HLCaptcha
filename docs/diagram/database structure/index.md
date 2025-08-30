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
