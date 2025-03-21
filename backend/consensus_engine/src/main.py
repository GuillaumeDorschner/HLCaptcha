from fastapi import FastAPI
from fastapi import APIRouter
from pydantic import BaseModel

from ground_truth import ObjectDetection, Forecasting
import json
from utils.Logger import Logger


# ------------------ INIT ------------------
logger = Logger()
app = FastAPI(
    title="Captcha Consensus Engine API",
    version="1.0.0",
    description="API to calculate ground truth and verify user annotations. for more info on the data on annotations, please refer to the documentation of LS [project](https://api.labelstud.io/api-reference/api-reference/tasks/create-many-status), [get list task](https://api.labelstud.io/api-reference/api-reference/tasks/list)",
)
api_router = APIRouter()

# ------------------ MODELS ------------------
class ObjectDetectionRequest(BaseModel):
    goodData: list
    badData: list
class TimeSeriesRequest(BaseModel):
    data: list

ObjectD = ObjectDetection(logger)
Forecast = Forecasting(logger)

# ----------------- computer vision -----------------
@api_router.post("/objectDetection/gt")
async def object_detection(data: ObjectDetectionRequest):
    if True :
        gt_generated = ObjectD.compute_gt(data)
        return {"status": "success", "result": gt_generated}
    elif False:
        verification_result = ObjectD.verify_annotations(data)
        return {"status": "success", "result": verification_result}
    else:
        return {"status": "error", "message": "Invalid request"}

@api_router.post("/objectDetection/verify")
async def object_detection(data: ObjectDetectionRequest):
    pass


# ----------------- time series -----------------
@api_router.post("/timeSeries/gt")
async def time_series_analysis(request: TimeSeriesRequest):
    pass

@api_router.post("/timeSeries/verify")
async def time_series_analysis(request: TimeSeriesRequest):
    pass

app.include_router(api_router, prefix="/api/v1")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)




##############################
# OLD TEST
##############################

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