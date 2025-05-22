# 📓 Jupyter Notebooks — Ground Truth & Verification

These notebooks contains exploratory notebooks used for protoypoing through visual debugging and pandas-based iteration during the development of the [Captcha Consensus Engine](../../backend/consensus_engine/README.md). These notebooks were to prototype and manually validate:

- Visual inspection of clustering, IoU thresholds, and label consensus
- Ground Truth generation from raw annotation data
- Annotation verification against computed ground truth

## Structure

```plaintext
.
├── groundTruth.ipynb
├── verification.ipynb
├── requirements.txt
├── README.md
├── data
└── img
```

## Use Cases

- Analyze intermediate results of the consensus pipeline
- Fine-tune clustering parameters (`eps`, `min_samples`, `IoUThreshold`)
- Debug edge cases where ground truth or verification might fail
- Visualize annotation agreement using matplotlib / OpenCV

## Getting Started

### Prerequisites

Only need python since all the installation are done in the jupyter notebook.

- **Python** ≥ 3.13.x

## License

See the [LICENSE](../../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
