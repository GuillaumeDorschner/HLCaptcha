# 🤖 Consensus Engine — Captcha

The Consensus Engine is a Python microservice that computes **ground truth** from crowdsourced annotations and **verifies user annotations** using advanced clustering, OOD detection, and statistical methods, this service is base on the Work prevously done on the [Jupyter Note books](../../dev/jupyter/README.md). It exposes an HTTP API built with **FastAPI** and is designed to integrate tightly with Captcha and the overall Label Studio.

## Features

- Compute **ground truth** using clustering and IoU-based overlap
- Verify **object detection annotations**
- JSON in/out via simple REST API
- Used by background workers (`jobs/`) and the MITM server
- Includes **healthcheck endpoint** and test coverage

## Structure

```plaintext
consensus_engine/
├── healthcheck.py
├── Pipfile
├── requirements.txt
├── src/
│   ├── main.py                 # FastAPI app + endpoints
│   ├── ground_truth/
│   │   ├── ground_truth.py     # Abstract base class
│   │   ├── computer_vision/
│   │   │   ├── computer_vision.py
│   │   │   └── object_detection.py
│   │   └── time_series/
│   │       ├── forecasting.py
│   │       └── time_series.py
│   └── utils/Logger.py         # Custom logger
└── tests/
    ├── object_detection/
    └── forecasting/
```

## Getting Started

### Requirements

- **Python** ≥ 3.13.x
- **pipenv** & **Pipfile**

### Install

```bash
pip install -r requirements.txt
```

### Run the API

Before running the server rename the `.env.example` file to `.env` and fill in the required environment variables.

```bash
python src/main.py
```

Open your browser to the URL printed in the terminal.

## API Endpoints

Each task type (e.g. `objectDetection`) has two main endpoints:

| Method | Path                    | Purpose                                 |
| ------ | ----------------------- | --------------------------------------- |
| `POST` | `/api/v1/<type>/gt`     | Compute the ground truth for this type  |
| `POST` | `/api/v1/<type>/verify` | Verify a user annotation against the GT |
| `GET`  | `/api/health`           | Healthcheck                             |

### Supported Types (so far):

- `objectDetection`
- `timeSeries` (coming soon)

> ✅ To add a new type, just implement the `gt` and `verify` endpoints under `/api/v1/<your_type>/`.

## Testing

```bash
pytest
```

<!-- TODO: finilase testing -->

## Healthcheck

To integrate with Kubernetes or Docker:

```bash
python healthcheck.py
```

## License

See the [LICENSE](../../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
