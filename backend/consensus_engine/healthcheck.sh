  #!/bin/sh
  curl --fail http://localhost:${CONSENSUS_ENGINE_PORT}/health || exit 1
