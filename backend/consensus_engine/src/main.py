from fastapi import FastAPI
from fastapi import APIRouter
from pydantic import BaseModel

from ground_truth import ObjectDetection, Forecasting
import json
from utils.Logger import Logger
import os
import sys


# ------------------ INIT ------------------
logger = Logger()
app = FastAPI(
    title="Captcha Consensus Engine API hdjkfhq kjslh fqksldjh fkjdsqh fk",
    version="1.0.0",
    description="API to calculate ground truth and verify user annotations. for more info on the data on annotations, please refer to the documentation of LS [project](https://api.labelstud.io/api-reference/api-reference/tasks/create-many-status), [get list task](https://api.labelstud.io/api-reference/api-reference/tasks/list)",
)
api_router = APIRouter()
port = os.getenv('CONSENSUS_ENGINE_PORT')
if port is None:
    print("Environment variable CONSENSUS_ENGINE_PORT is not set", file=sys.stderr)
    sys.exit(1)

# ------------------ MODELS ------------------
class ObjectDetectionRequestGT(BaseModel):
    data: list

class ObjectDetectionRequestVerify(BaseModel):
    groundTruth: dict
    annotations: dict
class TimeSeriesRequest(BaseModel):
    data: list

ObjectD = ObjectDetection(logger)
Forecast = Forecasting(logger)

# ----------------- computer vision -----------------
@api_router.post("/objectDetection/gt")
async def object_detection(data: ObjectDetectionRequestGT):
    try:
        if data is None or data.data is None:
            return {"status": "error", "message": "No data provided"}
        data = data.data
        result = ObjectD.compute_gt(data)
        return {"status": "success", "result": result}
    except Exception as e:
        logger.error(f"Error in object detection: {e}")
        return {"status": "error", "message": str(e)}

@api_router.post("/objectDetection/verify")
async def object_detection(data: ObjectDetectionRequestVerify):
    try:
        if data is None or data.groundTruth is None or data.annotations is None:
            return {"status": "error", "message": "Missing data"}
        answer = ObjectD.verify_annotations(data.groundTruth, data.annotations)
        if answer:
            return {"status": "success", "answer": answer}
        else:
            return {"status": "failed", "message": "Annotations do not match ground truth"}
    except Exception as e:
        logger.error(f"Error in object detection: {e}")
        return {"status": "error", "message": str(e)}


# ----------------- time series -----------------
@api_router.post("/timeSeries/gt")
async def time_series_analysis(request: TimeSeriesRequest):
    return {
        "status": "None",
        "message": "This feature does not exist yet."
    }
    pass

@api_router.post("/timeSeries/verify")
async def time_series_analysis(request: TimeSeriesRequest):
    pass

# ----------------- health check -----------------
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "service": "Captcha Consensus Engine",
        "version": "1.0.0"
    }

@app.get("/api/consensus/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "service": "Captcha Consensus Engine",
        "version": "1.0.0"
    }

# ----------------- router -----------------
app.include_router(api_router, prefix="/api/consensus/v1")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(port), reload=False)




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