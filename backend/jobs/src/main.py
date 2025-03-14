from fastapi import FastAPI
from pydantic import BaseModel

from ground_truth import ObjectDetection, Forecasting
import json
from utils.Logger import Logger

logger = Logger()
app = FastAPI()
    
class ObjectDetectionRequest(BaseModel):
    goodData: list
    badData: list
class TimeSeriesRequest(BaseModel):
    data: list

ObjectD = ObjectDetection(logger)
Forecast = Forecasting(logger)


@app.post("/objectDetection")
async def object_detection(request: ObjectDetectionRequest):
    data = request # TODO: in request there is data and type gt or verify
    
    if True :
        gt_generated = ObjectD.compute_gt(data)
        return {"status": "success", "result": gt_generated}
    elif False:
        verification_result = ObjectD.verify_annotations(data)
        return {"status": "success", "result": verification_result}
    else:
        return {"status": "error", "message": "Invalid request"}

@app.post("/timeSeries")
async def time_series_analysis(request: TimeSeriesRequest):
    pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)




def test():
    """
    Quick base test to know it works
    """
    with open('./data/goodData.json') as f:
        goodData = json.load(f)

    with open('./data/badData.json') as f:
        badData = json.load(f)

    log = Logger()
    ObjectD = ObjectDetection(log)

    data = goodData + badData

    gt_generated = ObjectD.compute_gt(data)

    print(gt_generated)