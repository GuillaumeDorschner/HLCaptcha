# 📓 Jupyter Notebooks — Ground Truth & Verification

These notebooks contain exploratory work used for prototyping through visual debugging and pandas-based iteration during the development of the [Captcha Consensus Engine](../../backend/consensus_engine/README.md). They were used to prototype and manually validate:

- Visual inspection of clustering, IoU thresholds, and label consensus
- Ground truth generation from raw annotation data
- Annotation verification against the computed ground truth

Additional showcase examples are available in other branches. See the [street example](https://github.com/GuillaumeDorschner/HLCaptcha/blob/jupyter/car_street/dev/jupyter/groundTruth.ipynb) and the [car and dog example](https://github.com/GuillaumeDorschner/HLCaptcha/blob/jupyter/cat_dog/dev/jupyter/groundTruth.ipynb).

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
