# 📓 Jupyter Notebooks — Ground Truth & Verification

This folder contains exploratory notebooks used during the development of the **Captcha Consensus Engine**. These notebooks allow you to prototype and manually validate:

- 📦 Ground Truth generation from raw annotation data
- ✅ Annotation verification against computed ground truth
- 📊 Visual inspection of clustering, IoU thresholds, and label consensus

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

Install the project’s Python dependencies, including Jupyter:

```bash
pipenv install
pipenv shell
pip install notebook matplotlib opencv-python
```

Or using pip:

```bash
pip install -r ../../consensus_engine/requirements.txt
pip install notebook matplotlib opencv-python
```

### Launch Jupyter

```bash
jupyter notebook
```

## Background

These notebooks use the same core logic as the Python backend (`consensus_engine/`), but allow faster prototyping through visual debugging and pandas-based iteration.

You can test:

- Clustering using DBSCAN
- Filtering clusters based on label frequency
- IoU-based filtering
- Bounding box merging (mean, median, mode)
- Matching logic using Hungarian algorithm

## 📌 Notes

- Some data is embedded in the notebooks or temporarily loaded from files (`goodData.json`, `badData.json`).
- Parameters like thresholds and clustering settings can be changed at the top of the notebooks.
- These notebooks were essential for calibrating the final verification engine.

## License

See the [LICENSE](../../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
