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
