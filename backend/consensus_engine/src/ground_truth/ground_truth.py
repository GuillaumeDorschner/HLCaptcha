import json
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING, Type

import pandas as pd

if TYPE_CHECKING:
    from utils.Logger import Logger
t_logger = Type["Logger"]
class GroundTruth(ABC):
    def __init__(self, logger: t_logger):
        self.logger = logger

    @abstractmethod
    def compute_gt(self, data_json: str) -> str:
        """
        Computes the ground truth for the given dataset.

        Args:
            data_json (str): JSON string containing the dataset.

        Returns:
            str: JSON string with calculated ground truth.
        """
        pass

    @abstractmethod
    def verify_annotations(self, data_json: str) -> bool:
        """
        Verifies the annotations of the dataset.

        Returns:
            bool: True if annotations are valid, False otherwise.
        """
        pass

    def convert_to_json(self, df: pd.DataFrame) -> str:
        return df.to_json(orient='records')

    def convert_to_df(self, data_json: str) -> pd.DataFrame:
        return pd.read_json(data_json)