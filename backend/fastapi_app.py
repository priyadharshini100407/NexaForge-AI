from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

import numpy as np
import cv2
import os
import datetime

# ======================================
# FASTAPI APP
# ======================================

app = FastAPI()

# ======================================
# CORS
# ======================================

app.add_middleware(

    CORSMiddleware,

    allow_origins=["*"],

    allow_methods=["*"],

    allow_headers=["*"],
)

# ======================================
# DATASET
# ======================================

DATASET_PATH = "dataset2"

# ======================================
# FEATURE EXTRACTION
# ======================================

def extract_features(img):

    img = cv2.resize(img, (128,128))

    img = cv2.GaussianBlur(img, (3,3), 0)

    return img.flatten()

# ======================================
# DEFECT PREDICTION
# ======================================

def predict_defect(input_img):

    input_features = extract_features(input_img)

    best_match = None

    best_score = float('inf')

    # SEARCH DATASET

    for label in os.listdir(DATASET_PATH):

        folder = os.path.join(DATASET_PATH, label)

        for file in os.listdir(folder)[:10]:

            path = os.path.join(folder, file)

            img = cv2.imread(path)

            if img is None:
                continue

            features = extract_features(img)

            score = np.linalg.norm(
                input_features - features
            )

            if score < best_score:

                best_score = score

                best_match = label

    # ======================================
    # CONFIDENCE SCORE
    # ======================================

    confidence = max(
        0,
        100 - (best_score / 10000)
    )

    confidence = round(confidence, 2)

    # ======================================
    # DECISION LOGIC
    # ======================================

    if confidence >= 70:

        defect_status = "YES"

        severity = "Critical"

    elif confidence >= 45:

        defect_status = "YES"

        severity = "Warning"

    else:

        defect_status = "NO"

        severity = "Healthy"

        best_match = "No Defect"

    return {

        "defect": defect_status,

        "type": best_match,

        "confidence": confidence,

        "severity": severity
    }

# ======================================
# API ROUTE
# ======================================

@app.post("/predict")

async def predict(file: UploadFile = File(...)):

    contents = await file.read()

    img = cv2.imdecode(

        np.frombuffer(contents, np.uint8),

        cv2.IMREAD_COLOR
    )

    # INVALID IMAGE

    if img is None:

        return {

            "error":"Invalid image uploaded"
        }

    # PREDICT

    result = predict_defect(img)

    # TIME

    current_time = datetime.datetime.now().strftime(
        "%I:%M:%S %p"
    )

    current_date = datetime.date.today().strftime(
        "%d-%m-%Y"
    )

    # RESPONSE

    return {

        "defect": result["defect"],

        "type": result["type"],

        "confidence": result["confidence"],

        "severity": result["severity"],

        "time": current_time,

        "date": current_date
    }

# ======================================
# RUN SERVER
# ======================================

# RUN USING:
# uvicorn fastapi_app:app --reload