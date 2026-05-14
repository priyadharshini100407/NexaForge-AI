let history = [];


// ==============================
// LINE CHART
// ==============================

const lineChart = new Chart(

    document.getElementById("lineChart"),

    {

        type: 'line',

        data: {

            labels: [],

            datasets: [

                {

                    label: 'Efficiency Trend',

                    data: [],

                    borderColor: '#38bdf8',

                    backgroundColor:
                    'rgba(56,189,248,0.2)',

                    fill: true,

                    tension: 0.4,

                    pointRadius: 4

                }

            ]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: 'white'
                    }
                }
            },

            scales: {

                x: {

                    ticks: {

                        color: 'white'
                    },

                    grid: {

                        color:
                        'rgba(255,255,255,0.1)'
                    }
                },

                y: {

                    ticks: {

                        color: 'white'
                    },

                    grid: {

                        color:
                        'rgba(255,255,255,0.1)'
                    }
                }
            }
        }
    }
);


// ==============================
// BAR CHART
// ==============================

const barChart = new Chart(

    document.getElementById("barChart"),

    {

        type: 'bar',

        data: {

            labels: [

                'Temperature',
                'Torque',
                'Wear'

            ],

            datasets: [

                {

                    label: 'Risk Level',

                    data: [0, 0, 0],

                    backgroundColor: [

                        '#ef4444',
                        '#f59e0b',
                        '#38bdf8'

                    ],

                    borderRadius: 10
                }

            ]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: 'white'
                    }
                }
            },

            scales: {

                x: {

                    ticks: {

                        color: 'white'
                    },

                    grid: {

                        color:
                        'rgba(255,255,255,0.1)'
                    }
                },

                y: {

                    ticks: {

                        color: 'white'
                    },

                    grid: {

                        color:
                        'rgba(255,255,255,0.1)'
                    }
                }
            }
        }
    }
);


// ==============================
// OPTIMIZATION FUNCTION
// ==============================

async function optimize(){

    // INPUT VALUES

    let temp =
    parseFloat(
        document.getElementById("temp").value
    );

    let rpm =
    parseFloat(
        document.getElementById("rpm").value
    );

    let torque =
    parseFloat(
        document.getElementById("torque").value
    );

    let wear =
    parseFloat(
        document.getElementById("wear").value
    );

    // VALIDATION

    if(

        isNaN(temp) ||
        isNaN(rpm) ||
        isNaN(torque) ||
        isNaN(wear)

    ){

        alert(
            "Please fill all input fields."
        );

        return;
    }

    try{

        // ==============================
        // API REQUEST
        // ==============================

        const res = await fetch(

            "http://127.0.0.1:5000/optimize",

            {

                method: "POST",

                headers: {

                    "Content-Type":
                    "application/json"
                },

                body: JSON.stringify({

                    temp: temp,

                    rpm: rpm,

                    torque: torque,

                    wear: wear
                })
            }
        );

        const data = await res.json();

        // ==============================
        // UPDATE TOP CARDS
        // ==============================

        document.getElementById("status")
        .innerText = data.status;

        document.getElementById("efficiency")
        .innerText =
        data.efficiency + "%";

        document.getElementById("optRPM")
        .innerText =
        data.optimal_rpm;

        // ==============================
        // UPDATE PRODUCTION CARD
        // ==============================

        document.getElementById("output")
        .innerText =
        data.production_output +
        " units/hr";

        document.getElementById("decision")
        .innerText =
        data.decision;

        // ==============================
        // UPDATE TABLE
        // ==============================

        document.getElementById("tableTemp")
        .innerText = temp;

        document.getElementById("tableRPM")
        .innerText = rpm;

        document.getElementById("tableTorque")
        .innerText = torque;

        document.getElementById("tableWear")
        .innerText = wear;

        // ==============================
        // STATUS COLORS
        // ==============================

        if(data.status === "Critical"){

            document.getElementById("status")
            .style.color = "#ef4444";

            document.getElementById("alertBox")
            .innerHTML =

            "⚠ Critical operational " +
            "condition detected.<br>" +

            "Immediate optimization " +
            "recommended.";

        }

        else if(
            data.status === "Moderate"
        ){

            document.getElementById("status")
            .style.color = "#f59e0b";

            document.getElementById("alertBox")
            .innerHTML =

            "⚠ Moderate efficiency " +
            "degradation detected.<br>" +

            "Monitor system closely.";

        }

        else{

            document.getElementById("status")
            .style.color = "#10b981";

            document.getElementById("alertBox")
            .innerHTML =

            "✅ Production line operating " +
            "at optimal efficiency.";
        }

        // ==============================
        // UPDATE LINE CHART
        // ==============================

        history.push(data.efficiency);

        lineChart.data.labels.push(
            history.length
        );

        lineChart.data.datasets[0].data =
        history;

        lineChart.update();

        // ==============================
        // UPDATE BAR CHART
        // ==============================

        barChart.data.datasets[0].data =
        data.risks;

        barChart.update();

    }

    catch(error){

        console.log(error);

        alert(
            "Backend connection failed."
        );
    }
}