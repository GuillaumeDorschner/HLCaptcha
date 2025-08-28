import json

from .time_series import TimeSeries


class Forecasting(TimeSeries):
    def compute_gt(self, data_json: str) -> str:
        data = json.loads(data_json)
        # TODO: implement gt for forecasting
        self.data = data
        return json.dumps(self.data)

    def verify_annotations(self) -> bool:
        if not self.data:
            return False
        # TODO: implement verification for forecasting
        return True
