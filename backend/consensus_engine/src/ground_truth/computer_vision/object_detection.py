from __future__ import annotations

import json
from datetime import datetime
from typing import TYPE_CHECKING  # <- keep only this from typing

import numpy as np
import pandas as pd
from scipy import stats
from scipy.optimize import linear_sum_assignment
from scipy.spatial.distance import cdist
from sklearn.cluster import DBSCAN

from .computer_vision import ComputerVision

if TYPE_CHECKING:
    from utils.Logger import Logger  # type-only import


class ObjectDetection(ComputerVision):
    def __init__(self, logger: Logger):

        """
        Initialize the ObjectDetection class. Inherits from ComputerVision.
        You shouldn't use the constructor directly, but rather call the compute_gt() and verify_annotations() methods.

        Args:
            None

        Returns:
            None
        """
        try:
            super().__init__(logger)
            self.gt = {
                "eps": 30, # maximum distance between two samples for one to be considered as in the neighborhood of the other
                "min_samples": 2,  # minimum number of samples to form a cluster
                "thresholdKeepCluster": 0.3, # percentage of annotators that need to agree on a cluster for it to be kept
                "IoUThreshold": 0.7 # threshold for the mean IuO so the box is considered in the cluster
            }

            self.verify = {
                "IoUThreshold": 0.6 # threshold severity of the verification
            }

            # inner data
            self.original_width = None
            self.original_height = None
            self.projectID = 1
            self.num_annotators = None
        except Exception as e:
            self.logger.error(f"Error in ObjectDetection init: {e}")

    def compute_gt(self, data: dict) -> dict:
        """
        Compute the ground truth from the users annotations. Recommended to have at least more than 40 annotation for a good result.

        Args:
            data (dict): User's annotations JSON data.
        
        Returns:
            dict: Ground truth JSON data
        """
        try:
            if not data:
                raise ValueError("No data provided.")

            self.num_annotators = len(data)



            df = self._to_dataframe(data, annotation_type="gt")
            
            clusters = self._clusteriseInSpace(df)

            filtered_clusters = self._FilterLabelsPerCluster(clusters)

            filtered_consensus_clusters = self._filterClustersOnConsensus(filtered_clusters)

            filtered_IoU = self._IuOInCluster(filtered_consensus_clusters)

            gtCreation = self._getBoundingBox(filtered_IoU)

            return self._generate_json(gtCreation)
        except Exception as e:
            self.logger.error(f"Error in compute_gt: {e}")


    def verify_annotations(self, gt: dict, annotations: dict) -> bool:
        """
        Verify the credibility of the user's annotations by comparing them with the ground truth.

        Args:
            gt (dict): Ground truth JSON data.
            annotations (dict): User's annotations JSON data.

        Returns:
            bool: True if the annotations are credible, False otherwise.
        """
        try:
            if not annotations:
                return False
            
            if not gt:
                print("No ground truth")
                return False

            df_gt = self._to_dataframe(gt, annotation_type="verify")
            df_annotations = self._to_dataframe(annotations, annotation_type="verify")

            return self._verify_annotations(df_gt, df_annotations, self.verify["IoUThreshold"])
        except Exception as e:
            self.logger.error(f"Error in verify_annotations: {e}")


    # ----------------------------------------------------------------------------
    # Utily functions
    # ----------------------------------------------------------------------------

    def _to_dataframe(self, annotation_data: dict | list, annotation_type: str) -> pd.DataFrame:
        """
        Convert annotation JSON into a DataFrame with all the needed properties.

        Parameters:
        - annotation_data: dict or list
            If annotation_type == "gt", then this should be a single dict 
            with a "result" key.
            If annotation_type == "verify", then this should be a list of dicts, 
            each with its own "result" key.
        - annotation_type: str
            Either "gt" or "verify", depending on the JSON structure.
        
        Returns:
        - pd.DataFrame: with the following [label, x_min, y_min, x_max, y_max, width, height, center_x, center_y, center_x_percent, center_y_percent, original_width, original_height]
        """
        try:
            all_items = []

            if annotation_type == "verify":
                if not isinstance(annotation_data, dict):
                    raise ValueError("For 'gt' type, annotation_data must be a single dict.")
                if "result" not in annotation_data or not annotation_data["result"]:
                    raise ValueError("Invalid GT JSON format. 'result' key not found or is empty.")
                
                all_items = annotation_data["result"]
                
            elif annotation_type == "gt":
                if not isinstance(annotation_data, list):
                    raise ValueError("For 'verify' type, annotation_data must be a list of dicts.")
                
                # Flatten all bounding boxs
                for ann in annotation_data:
                    if "result" in ann and ann["result"]:
                        all_items.extend(ann["result"])
                if len(all_items) == 0:
                    raise ValueError("No bounding boxes found in 'verify' data.")
            
            else:
                raise ValueError("annotation_type must be either 'gt' or 'verify'.")

            first_item = all_items[0]
            if "original_width" not in first_item or "original_height" not in first_item:
                raise ValueError("Missing 'original_width' or 'original_height' in bounding box data.")

            self.original_width = first_item["original_width"]
            self.original_height = first_item["original_height"]

            data_records = []
            for item in all_items:
                if "value" not in item:
                    continue

                value = item["value"]
                x_min = (value["x"] / 100.0) * self.original_width
                y_min = (value["y"] / 100.0) * self.original_height
                width = (value["width"] / 100.0) * self.original_width
                height = (value["height"] / 100.0) * self.original_height

                label = value["rectanglelabels"][0] if value["rectanglelabels"] else "NoLabel"

                x_center = x_min + width / 2
                y_center = y_min + height / 2

                x_center_percent = (x_center * 100) / self.original_width
                y_center_percent = (y_center * 100) / self.original_height

                data_records.append({
                    "label": label,
                    "x_min": x_min,
                    "y_min": y_min,
                    "x_max": x_min + width,
                    "y_max": y_min + height,
                    "width": width,
                    "height": height,
                    "center_x": x_center,
                    "center_y": y_center,
                    "center_x_percent": x_center_percent,
                    "center_y_percent": y_center_percent,
                    "original_width": self.original_width,
                    "original_height": self.original_height
                })
            
            return pd.DataFrame(data_records)
        except Exception as e:
            self.logger.error(f"Error in _to_dataframe: {e}")

    
    def _clusteriseInSpace(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Creation of clusters based on the spacing of centers

        Args:
            df (pd.DataFrame): DataFrame of bounding box properties

        Returns:
            pd.DataFrame: DataFrame with an additional 'cluster' column
        """
        try:
            centers = df[["center_x", "center_y"]].values
            dbscan = DBSCAN(eps=self.gt["eps"], min_samples=self.gt["min_samples"]).fit(centers)
            df["cluster"] = dbscan.labels_
            num_clusters = len(set(dbscan.labels_)) - (1 if -1 in dbscan.labels_ else 0)

            if num_clusters == 0:
                raise ValueError("No clusters found: DBSCAN failed to detect any meaningful clusters.")
            
            return df
        except Exception as e:
            self.logger.error(f"Error in _clusteriseInSpace: {e}")

    def _FilterLabelsPerCluster(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Filter the labels per cluster to keep only the most common label.

        Args:
            df (pd.DataFrame): DataFrame

        Returns:
            df (pd.DataFrame): DataFrame
        """
        try:
            cluster_label_counts = df.groupby(["cluster", "label"]).size().reset_index(name="count")
            majority_labels = cluster_label_counts.loc[cluster_label_counts.groupby("cluster")["count"].idxmax()]
            df = df.merge(majority_labels[['cluster', 'label']], on=['cluster', 'label'], how='inner')
            return df
        except Exception as e:
            self.logger.error(f"Error in _FilterLabelsPerCluster: {e}")

    def _IuOInCluster(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Compute the Intersection over Union (IoU) for each bounding box within a cluster.
        The calulation is done by averaging the IoU of each bounding box with all other bounding boxes in the same cluster, giving O(n²).

        Args:
            df (pd.DataFrame): DataFrame of bounding box properties

        Returns:
            df (pd.DataFrame): DataFrame with an additional 'IoU' column
        """
        try:
            df = df.reset_index(drop=True)  # Reset index to ensure consistent indexing
            iou_values = np.zeros(len(df))

            for _cluster_id, cluster_df in df.groupby("cluster"):
                cluster_indices = cluster_df.index.tolist()

                for i, idx in enumerate(cluster_indices):
                    iou_list = []

                    for j, jdx in enumerate(cluster_indices):
                        if i != j:
                            iou = self._compute_iou(
                                (df.loc[idx, "x_min"], df.loc[idx, "y_min"], df.loc[idx, "width"], df.loc[idx, "height"]),
                                (df.loc[jdx, "x_min"], df.loc[jdx, "y_min"], df.loc[jdx, "width"], df.loc[jdx, "height"])
                            )
                            iou_list.append(iou)

                    iou_values[idx] = np.mean(iou_list) if iou_list else 0.0  # Store avg IoU

            df["IoU"] = iou_values

            df = df[df["IoU"] >= self.gt["IoUThreshold"]].reset_index(drop=True)

            return df
        except Exception as e:
            self.logger.error(f"Error in _IuOInCluster: {e}")

    def _filterClustersOnConsensus(self, df: pd.DataFrame) -> pd.DataFrame:
        return df.groupby('cluster').filter(lambda x: len(x) / self.num_annotators > self.gt["thresholdKeepCluster"])

    def _verify_annotations(
        self,
        gt_df: pd.DataFrame,
        user_df: pd.DataFrame,
        iou_threshold: float = 0.6
    ) -> bool:
        """
        Check if the user's annotation is credible by:
        - Verifying the same number of bounding boxes
        - Matching boxes based on center points via Hungarian assignment
        - Checking label matches
        - Checking IoU exceeds the threshold

        Returns boolean value indicating if the user's annotation is credible. Can throw ValueError if json isn't valid.
        """
        try:
            if len(gt_df) != len(user_df):
                raise ValueError(
                    f"Mismatch in number of bounding boxes: GT={len(gt_df)}, User={len(user_df)}."
                )

            gt_centers = gt_df[["center_x", "center_y"]].values
            user_centers = user_df[["center_x", "center_y"]].values
            dist_matrix = cdist(gt_centers, user_centers, metric="euclidean")

            # pairing
            gt_indices, user_indices = linear_sum_assignment(dist_matrix)

            for gt_idx, user_idx in zip(gt_indices, user_indices, strict=True):
                gt_box = gt_df.iloc[gt_idx]
                user_box = user_df.iloc[user_idx]

                # Check label
                if gt_box["label"] != user_box["label"]:
                    print(f"Label mismatch: GT({gt_box['label']}), User({user_box['label']})")
                    return False

                # Check IoU
                iou_val = self._compute_iou(
                                (gt_box.loc["x_min"], gt_box.loc["y_min"], gt_box.loc["width"], gt_box.loc["height"]),
                                (user_box.loc["x_min"], user_box.loc["y_min"], user_box.loc["width"], user_box.loc["height"])
                            )
                if iou_val < iou_threshold:
                    print(f"IoU below threshold: IoU={iou_val}, GT index={gt_idx}, User index={user_idx}")
                    return False

            return True
        except Exception as e:
            self.logger.error(f"Error in _verify_annotations: {e}")

    def _compute_iou(self, box_a: tuple, box_b: tuple) -> float:
        """
        Compute the Intersection over Union (IoU) between two bounding boxes.
        Each box is a tuple of (x_min, y_min, width, height).
        """
        try:
            x_min_a, y_min_a, width_a, height_a = box_a
            x_max_a, y_max_a = x_min_a + width_a, y_min_a + height_a

            x_min_b, y_min_b, width_b, height_b = box_b
            x_max_b, y_max_b = x_min_b + width_b, y_min_b + height_b

            x_min_inter = max(x_min_a, x_min_b)
            y_min_inter = max(y_min_a, y_min_b)
            x_max_inter = min(x_max_a, x_max_b)
            y_max_inter = min(y_max_a, y_max_b)

            inter_width = max(0.0, x_max_inter - x_min_inter)
            inter_height = max(0.0, y_max_inter - y_min_inter)
            intersection_area = inter_width * inter_height

            box_a_area = width_a * height_a
            box_b_area = width_b * height_b
            union_area = box_a_area + box_b_area - intersection_area

            if union_area == 0:
                return 0.0
            return intersection_area / union_area
        except Exception as e:
            self.logger.error(f"Error in _compute_iou: {e}")
    
    def _getBoundingBox(self, df: pd.DataFrame, method="median") -> pd.DataFrame:
        """
        Compute a representative bounding box from the DataFrame using the specified method.
        
        Args:
            df (pd.DataFrame): DataFrame containing bounding boxes with x_min, y_min, width, height.
            method (str): Method to compute the bounding box ("mode", "mean", "median").
        
        Returns:
            pd.DataFrame: DataFrame with the computed bounding boxes.
        """
        try:
            cluster_boxes = []
            for cluster_id, cluster_df in df.groupby("cluster"):
                if method == "mode":
                    x_min = stats.mode(cluster_df["x_min"], keepdims=True)[0][0]
                    y_min = stats.mode(cluster_df["y_min"], keepdims=True)[0][0]
                    width = stats.mode(cluster_df["width"], keepdims=True)[0][0]
                    height = stats.mode(cluster_df["height"], keepdims=True)[0][0]

                elif method == "mean":
                    x_min = np.mean(cluster_df["x_min"])
                    y_min = np.mean(cluster_df["y_min"])
                    width = np.mean(cluster_df["width"])
                    height = np.mean(cluster_df["height"])

                elif method == "median":
                    x_min = np.median(cluster_df["x_min"])
                    y_min = np.median(cluster_df["y_min"])
                    width = np.median(cluster_df["width"])
                    height = np.median(cluster_df["height"])

                else:
                    raise ValueError("Invalid method. Choose from 'mode', 'mean', or 'median'.")
                
                x_center = x_min + width / 2
                y_center = y_min + height / 2
                x_percentage = (x_min * 100) / self.original_width
                y_percentage = (y_min * 100) / self.original_height
                width_percentage = (width * 100) / self.original_width
                height_percentage = (height * 100) / self.original_height
                x_center_percentage = (x_center * 100) / self.original_width
                y_center_percentage = (y_center * 100) / self.original_height

                cluster_boxes.append({
                    "x_min": x_min,
                    "y_min": y_min,
                    "width": width,
                    "height": height,
                    "x_percentage": x_percentage,
                    "y_percentage": y_percentage,
                    "x_center": x_center,
                    "y_center": y_center,
                    "x_center_percentage": x_center_percentage,
                    "y_center_percentage": y_center_percentage,
                    "width_percentage": width_percentage,
                    "height_percentage": height_percentage,
                    "label": cluster_df["label"].mode()[0],  # most common label by cluster
                    "original_width": self.original_width,
                    "original_height": self.original_height,
                    "cluster": cluster_id
                })
        
            return pd.DataFrame(cluster_boxes)
        except Exception as e:
            self.logger.error(f"Error in _getBoundingBox: {e}")
            
    def _generate_json(self, df: pd.DataFrame) -> dict:

        """
        Generate the final JSON format with annotations per cluster.

        Parameters:
        - df (pd.DataFrame): The filtered DataFrame containing all bounding boxes.

        Returns:
        - str: JSON string in the expected format.
        """
        try:
            json_output = {
                "result": [],
                "started_at": datetime.utcnow().isoformat() + "Z",
                "project": str(self.projectID)
            }

            for _cluster_id, box in df.groupby("cluster"):
                gt_box = box.iloc[0]

                annotation = {
                    "original_width": int(gt_box["original_width"]),
                    "original_height": int(gt_box["original_height"]),
                    "image_rotation": 0,
                    "value": {
                        "x": float(gt_box["x_percentage"]),
                        "y": float(gt_box["y_percentage"]),
                        "width": float(gt_box["width_percentage"]),
                        "height": float(gt_box["height_percentage"]),
                        "center": (float(gt_box["x_center_percentage"]), float(gt_box["y_center_percentage"])),
                        "rotation": 0,
                        "rectanglelabels": [str(gt_box["label"])]
                    },
                    "from_name": "label",
                    "to_name": "image",
                    "type": "rectanglelabels",
                    "origin": "groundtruth"
                }

                json_output["result"].append(annotation)

            return json.dumps(json_output, indent=4)
        except Exception as e:
            self.logger.error(f"Error in _generate_json: {e}")