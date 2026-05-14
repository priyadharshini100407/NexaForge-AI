from flask import Flask, request, jsonify
from flask_cors import CORS

import datetime
import random

# =========================================
# FLASK APP
# =========================================

app = Flask(__name__)

CORS(app)

# =========================================
# OPTIMIZATION LOGIC
# =========================================

def optimize_system(temp, rpm, torque, wear):

    # STARTING EFFICIENCY

    efficiency = 100

    # ======================
    # TEMPERATURE ANALYSIS
    # ======================

    if temp > 320:

        efficiency -= 20

    elif temp > 300:

        efficiency -= 10

    # ======================
    # TORQUE ANALYSIS
    # ======================

    if torque > 65:

        efficiency -= 15

    elif torque > 50:

        efficiency -= 8

    # ======================
    # TOOL WEAR ANALYSIS
    # ======================

    if wear > 200:

        efficiency -= 10

    elif wear > 120:

        efficiency -= 5

    # ======================
    # LIMIT VALUES
    # ======================

    if efficiency < 0:

        efficiency = 0

    # ======================
    # STATUS
    # ======================

    if efficiency >= 85:

        status = "Optimal"

    elif efficiency >= 60:

        status = "Moderate"

    else:

        status = "Critical"

    # ======================
    # OPTIMAL RPM
    # ======================

    if rpm > 1600:

        optimal_rpm = rpm - 200

    else:

        optimal_rpm = rpm + 100

    # ======================
    # PRODUCTION OUTPUT
    # ======================

    production_output = round(
        500 + (efficiency * 2)
    )

    # ======================
    # DECISION
    # ======================

    if status == "Critical":

        decision = (
            "Reduce machine load "
            "and replace damaged tool."
        )

    elif status == "Moderate":

        decision = (
            "Adjust RPM and monitor "
            "system performance."
        )

    else:

        decision = (
            "System operating at "
            "peak efficiency."
        )

    # ======================
    # RISKS
    # ======================

    temp_risk = 100 if temp > 320 else 35

    torque_risk = 100 if torque > 65 else 45

    wear_risk = 100 if wear > 200 else 25

    # ======================
    # ENERGY CONSUMPTION
    # ======================

    energy_consumption = round(

        random.uniform(65, 95),

        2
    )

    # ======================
    # MACHINE HEALTH
    # ======================

    machine_health = round(

        efficiency - random.uniform(2, 8),

        2
    )

    # ======================
    # TIME
    # ======================

    current_time = datetime.datetime.now().strftime(

        "%I:%M:%S %p"
    )

    # ======================
    # RETURN RESULT
    # ======================

    return {

        "status": status,

        "efficiency": efficiency,

        "optimal_rpm": optimal_rpm,

        "production_output": production_output,

        "decision": decision,

        "energy_consumption": energy_consumption,

        "machine_health": machine_health,

        "time": current_time,

        "risks": [

            temp_risk,

            torque_risk,

            wear_risk

        ]
    }

# =========================================
# API ROUTE
# =========================================

@app.route('/optimize', methods=['POST'])

def optimize():

    try:

        data = request.get_json()

        # INPUTS

        temp = float(data["temp"])

        rpm = float(data["rpm"])

        torque = float(data["torque"])

        wear = float(data["wear"])

        # PROCESS

        result = optimize_system(

            temp,

            rpm,

            torque,

            wear
        )

        return jsonify(result)

    except Exception as e:

        return jsonify({

            "error": str(e)

        })

# =========================================
# RUN APP
# =========================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5000,

        debug=True
    )