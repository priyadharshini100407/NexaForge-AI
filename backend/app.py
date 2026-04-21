from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import datetime

app = Flask(__name__)
CORS(app)

# LOAD DATA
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

model = RandomForestClassifier()
model.fit(X, y)

@app.route('/predict', methods=['POST'])
def predict():

    data = request.json

    air_temp = float(data["air_temp"])
    process_temp = float(data["process_temp"])
    rpm = float(data["rpm"])
    torque = float(data["torque"])
    tool_wear = float(data["tool_wear"])

    input_data = pd.DataFrame([{
        "Air temperature [K]": air_temp,
        "Process temperature [K]": process_temp,
        "Rotational speed [rpm]": rpm,
        "Torque [Nm]": torque,
        "Tool wear [min]": tool_wear
    }])

    prob = model.predict_proba(input_data)[0][1]

    # STATUS
    if prob > 0.7:
        status = "Critical"
    elif prob > 0.4:
        status = "Warning"
    else:
        status = "Healthy"

    # 🔥 DYNAMIC RISK LOGIC
    overheat = 1 if process_temp > 320 else 0
    torque_risk = 1 if torque > 65 else 0
    wear_risk = 1 if tool_wear > 220 else 0

    today = datetime.date.today().strftime("%d-%m-%Y")

    return jsonify({
        "status": status,
        "probability": round(prob * 100, 2),
        "temperature": process_temp,
        "date": today,
        "risks": [overheat, torque_risk, wear_risk]
    })

if __name__ == '__main__':
    app.run(debug=True)