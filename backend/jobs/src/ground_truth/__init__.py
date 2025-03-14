# INFO: User must not user abstract like ground_truth or time_series ! 
# __all__ list in __init__.py, you can control which modules or attributes
# are accessible when a user imports the package using a wildcard (*) import statement.

from .computer_vision.object_detection import ObjectDetection
from .time_series.forecasting import Forecasting

__all__ = ['ObjectDetection', 'Forecasting']