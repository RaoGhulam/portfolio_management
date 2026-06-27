document.getElementById("submitBtn").addEventListener("click", submitInvestment);
let globalData = null;

function covarianceToCorrelation(covMatrix, tickers) {
    const n = tickers.length;

    // extract standard deviations
    const std = new Array(n);

    for (let i = 0; i < n; i++) {
        std[i] = Math.sqrt(covMatrix[i][i]);
    }

    // build correlation matrix
    const corrMatrix = [];

    for (let i = 0; i < n; i++) {
        corrMatrix[i] = [];
        for (let j = 0; j < n; j++) {
            if (std[i] === 0 || std[j] === 0) {
                corrMatrix[i][j] = 0;
            } else {
                corrMatrix[i][j] =
                    covMatrix[i][j] / (std[i] * std[j]);
            }
        }
    }

    return corrMatrix;
}

function plotEfficientFrontier(portfolios) {
    const trace = {
        x: portfolios.map(p => p.risk),
        y: portfolios.map(p => p.return),
        mode: "markers+lines",
        type: "scatter",
        marker: { size: 8 },
        text: portfolios.map(p => `Portfolio ${p.id}`),
        customdata: portfolios.map(p => p.id)
    };

    const layout = {
        title: "Efficient Frontier",
        xaxis: { title: "Risk (Volatility)" },
        yaxis: { title: "Return" }
    };

    Plotly.newPlot("frontier", [trace], layout);
}


function plotCorrelationHeatmap(covarianceMatrix) {

    const tickers = Object.keys(covarianceMatrix);

    // Build covariance matrix in correct order
    const covMatrix = tickers.map(rowTicker =>
        tickers.map(colTicker =>
            covarianceMatrix[rowTicker][colTicker]
        )
    );

    const corr = covarianceToCorrelation(covMatrix, tickers);

    const trace = {
        z: corr,
        x: tickers,
        y: tickers,
        type: "heatmap",
        colorscale: "RdBu",
        zmin: -1,
        zmax: 1
    };

    const layout = {
        title: "Correlation Heatmap"
    };

    Plotly.newPlot("correlationHeatmap", [trace], layout);
}

function plotWeights(portfolio) {

    const labels = portfolio.weights.map((_, i) =>
        globalData.assets[i].asset
    );

    // convert to percentage
    const values = portfolio.weights.map(w => w * 100);

    const trace = {
        x: labels,
        y: values,
        type: "bar",
        text: values.map(v => v.toFixed(2) + "%"),
        textposition: "auto",
        marker: {
            color: "steelblue"
        }
    };

    const layout = {
        title: `Portfolio ${portfolio.id} Allocation (%)`,
        yaxis: {
            title: "Weight (%)",
            rangemode: "tozero"
        },
        xaxis: {
            title: "Assets"
        }
    };

    Plotly.newPlot("weights", [trace], layout);
}

function plotRiskReturnBreakdown(portfolio) {

    const assets = globalData.assets;

    const assetNames = assets.map(a => a.asset);
    const assetReturns = assets.map(a => a.return);
    const assetRisks = assets.map(a => a.risk);

    // Portfolio-level values
    const portfolioReturn = portfolio.return;
    const portfolioRisk = portfolio.risk;

    const traceAssetReturn = {
        x: assetNames,
        y: assetReturns,
        name: "Asset Return",
        type: "bar"
    };

    const traceAssetRisk = {
        x: assetNames,
        y: assetRisks,
        name: "Asset Risk",
        type: "bar"
    };

    const tracePortfolioReturn = {
        x: ["Portfolio"],
        y: [portfolioReturn],
        name: "Portfolio Return",
        type: "bar",
        marker: { color: "green" }
    };

    const tracePortfolioRisk = {
        x: ["Portfolio"],
        y: [portfolioRisk],
        name: "Portfolio Risk",
        type: "bar",
        marker: { color: "red" }
    };

    const layout = {
        title: `Portfolio ${portfolio.id} Overview`,
        barmode: "group",
        yaxis: {
            title: "Value"
        }
    };

    Plotly.newPlot("breakdownDiv", [
        traceAssetReturn,
        traceAssetRisk,
        tracePortfolioReturn,
        tracePortfolioRisk
    ], layout);
}

function setupPortfolioClickHandler(portfolios) {

    const graphDiv = document.getElementById("frontier");

    graphDiv.on("plotly_click", function (eventData) {

        const portfolioId = eventData.points[0].customdata;

        const selectedPortfolio = portfolios.find(p => p.id === portfolioId);

        if (!selectedPortfolio) {
            console.warn("Portfolio not found for id:", portfolioId);
            return;
        }

        console.log("Selected portfolio:", selectedPortfolio);

        createDetailContainers();
        plotWeights(selectedPortfolio);
        plotRiskReturnBreakdown(selectedPortfolio);
    });
}

function createDashboardLayout() {

    const dashboard = document.getElementById("dashboard");

    dashboard.innerHTML = "";

    // MAIN SECTION
    const mainSection = document.createElement("div");
    mainSection.id = "mainSection";

    // DETAIL SECTION
    const detailSection = document.createElement("div");
    detailSection.id = "detailSection";

    dashboard.appendChild(mainSection);
    dashboard.appendChild(detailSection);
}

function createMainContainers() {

    const mainSection = document.getElementById("mainSection");

    const sections = [
        { id: "frontier", title: "Efficient Frontier", h: 450 },
        { id: "correlationHeatmap", title: "Correlation Heat Map", h: 350 }
    ];

    sections.forEach(sec => {

        const title = document.createElement("h3");
        title.innerText = sec.title;

        const div = document.createElement("div");
        div.id = sec.id;
        div.style.width = "700px";
        div.style.height = sec.h + "px";
        div.style.marginBottom = "20px";

        mainSection.appendChild(title);
        mainSection.appendChild(div);
    });
}

function createDetailContainers() {

    const detailSection = document.getElementById("detailSection");

    // only create once
    if (detailSection.childElementCount > 0) return;

    const sections = [
        { id: "weights", title: "Portfolio Weights", h: 350 },
        { id: "breakdownDiv", title: "Risk/Return Breakdown", h: 350 }
    ];

    sections.forEach(sec => {

        const title = document.createElement("h3");
        title.innerText = sec.title;

        const div = document.createElement("div");
        div.id = sec.id;
        div.style.width = "700px";
        div.style.height = sec.h + "px";
        div.style.marginBottom = "20px";

        detailSection.appendChild(title);
        detailSection.appendChild(div);
    });
}

async function submitInvestment() {

    const tickerElements = document.querySelectorAll('input[name="tickers"]:checked');
    const tickers = Array.from(tickerElements).map(el => el.value);

    const shortSelling = document.querySelector('input[name="short_selling"]').checked;

    if (tickers.length === 0) {
        alert("Please select at least one ticker");
        return;
    }

    const data = { tickers, short_selling: shortSelling };

    try {
        const response = await fetch("http://127.0.0.1:8000/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        globalData = result;

        // create UI dynamically
        createDashboardLayout();
        createMainContainers();

        plotEfficientFrontier(result.portfolios);
        plotCorrelationHeatmap(result.covariance_matrix);
        setupPortfolioClickHandler(result.portfolios);

    } catch (err) {
        console.error(err);
    }
}