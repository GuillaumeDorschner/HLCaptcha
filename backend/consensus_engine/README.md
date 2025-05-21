# 🤖 Consensus Engine — Captcha

The Consensus Engine is a Python microservice that computes **ground truth** from crowdsourced annotations and **verifies user annotations** using advanced clustering, OOD detection, and statistical methods, this service is base on the Work prevously done on the [Jupyter Note books](../../dev/jupyter/README.md) for the creation and verificaiton. It exposes an HTTP API built with **FastAPI** and is designed to integrate tightly with Label Studio and the overall Captcha pipeline.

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

```bash
python src/main.py
```

Open your browser to the URL printed in the terminal.

## API Endpoints

| Method | Path                             | Description                                  |
| ------ | -------------------------------- | -------------------------------------------- |
| `GET`  | `/api/health`                    | Healthcheck                                  |
| `POST` | `/api/v1/objectDetection/gt`     | Compute ground truth from annotations        |
| `POST` | `/api/v1/objectDetection/verify` | Verify user annotations against ground truth |
| `POST` | `/api/v1/timeSeries/gt`          | _(WIP)_                                      |
| `POST` | `/api/v1/timeSeries/verify`      | _(WIP)_                                      |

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
