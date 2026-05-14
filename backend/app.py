from flask import Flask, request, jsonify
from flask_cors import CORS

import pandas as pd
from sklearn.ensemble import RandomForestClassifier

import datetime

app = Flask(__name__)
CORS(app)

# =========================
# LOAD DATASET
# =========================

df = pd.read_csv("dataset1/dataset.csv")

features = [

    "Air temperature [K]",
    "Process temperature [K]",
    "Rotational speed [rpm]",
    "Torque [Nm]",
    "Tool wear [min]"

]

X = df[features]

y = df["Machine failure"]

# =========================
# TRAIN MODEL
# =========================

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X, y)

# =========================
# ROUTE
# =========================

@app.route('/predict', methods=['POST'])

def predict():

    data = request.json

    # INPUT VALUES

    air_temp = float(data["air_temp"])

    process_temp = float(data["process_temp"])

    rpm = float(data["rpm"])

    torque = float(data["torque"])

    tool_wear = float(data["tool_wear"])

    # CREATE INPUT

    input_data = pd.DataFrame([{

        "Air temperature [K]": air_temp,

        "Process temperature [K]": process_temp,

        "Rotational speed [rpm]": rpm,

        "Torque [Nm]": torque,

        "Tool wear [min]": tool_wear

    }])

    # =========================
    # PREDICTION
    # =========================

    probability = model.predict_proba(input_data)[0][1]

    probability_percent = round(probability * 100, 2)

    # =========================
    # MACHINE STATUS
    # =========================

    if probability_percent >= 70:

        status = "Critical"

    elif probability_percent >= 40:

        status = "Warning"

    else:

        status = "Healthy"

    # =========================
    # RISK ANALYSIS
    # =========================

    overheat_risk = 0
    torque_risk = 0
    wear_risk = 0

    # TEMPERATURE

    if process_temp > 360:
        overheat_risk = 100

    elif process_temp > 340:
        overheat_risk = 70

    else:
        overheat_risk = 30

    # TORQUE

    if torque > 65:
        torque_risk = 100

    elif torque > 45:
        torque_risk = 70

    else:
        torque_risk = 30

    # TOOL WEAR

    if tool_wear > 220:
        wear_risk = 100

    elif tool_wear > 150:
        wear_risk = 70

    else:
        wear_risk = 30

    # DATE + TIME

    current_time = datetime.datetime.now().strftime("%I:%M %p")

    current_date = datetime.date.today().strftime("%d-%m-%Y")

    # =========================
    # RESPONSE
    # =========================

    return jsonify({

        "status": status,

        "probability": probability_percent,

        "temperature": process_temp,

        "rpm": rpm,

        "torque": torque,

        "tool_wear": tool_wear,

        "date": current_time,

        "full_date": current_date,

        "risks": [

            overheat_risk,

            torque_risk,

            wear_risk

        ]

    })


# =========================
# RUN APP
# =========================

if __name__ == '__main__':

    app.run(debug=True)