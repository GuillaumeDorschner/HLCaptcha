  #!/bin/sh
  curl --fail http://localhost:${MITM_PORT}/health || exit 1
