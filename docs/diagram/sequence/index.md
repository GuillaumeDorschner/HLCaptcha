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
