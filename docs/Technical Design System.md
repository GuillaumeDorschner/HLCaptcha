# Technical Design System

This document provides an in-depth overview of the Captcha Labeling System architecture, workflows, and data models. It complements the root README by detailing UML diagrams, data flows, and design rationale.

> [!NOTE]  
> All diagrams are generated with **PlantUML**, and their source code is commented within the Markdown files.  
> If you need to update a diagram, edit the commented PlantUML code and then use the server to regenerate the diagram.  
> I chose PlantUML because it is more powerful and flexible than Mermaid for creating complex diagrams.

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

![Activity Diagram](./diagram/activity/image.png)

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

Describes the main classes and their roles in the system. The GroundTruth is the mother class and for all the data will be overchange in child class.

![Class diagram](./diagram/class/image.png)

### Database structure

Visualizes how data is stored and linked in Redis and MongoDB. References are stored as IDs in different databases to optimize performance with Redis.

![Database structure](./diagram/database%20structure/image.png)

### Sequence diagram

Step-by-step flow of a user annotation, from task to storage.

![Sequence diagram](./diagram/sequence/image.png)

## GANTT

Project timeline split into phases with tasks and durations.

![Gantt Chart](./diagram/gantt/image.png)

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
