  #!/bin/sh
  curl --fail http://localhost:${LABELSTUDIO_PORT}/health || exit 1
