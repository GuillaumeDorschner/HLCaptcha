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
