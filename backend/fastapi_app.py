from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATASET_PATH = "dataset2"

def get_features(img):
    img = cv2.resize(img, (100,100))
    return img.flatten()

def predict_defect(input_img):

    input_feat = get_features(input_img)

    best_match = None
    best_score = float('inf')

    for label in os.listdir(DATASET_PATH):

        folder = os.path.join(DATASET_PATH, label)

        for file in os.listdir(folder)[:5]:

            path = os.path.join(folder, file)
            img = cv2.imread(path)

            feat = get_features(img)

            score = np.linalg.norm(input_feat - feat)

            if score < best_score:
                best_score = score
                best_match = label

    # SIMPLE DECISION
    if best_score < 500000:   # threshold (adjust if needed)
        return "YES", best_match
    else:
        return "NO", "No Defect"


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    contents = await file.read()
    img = cv2.imdecode(np.frombuffer(contents, np.uint8), cv2.IMREAD_COLOR)

    result, defect_type = predict_defect(img)

    return {
        "defect": result,
        "type": defect_type
    }