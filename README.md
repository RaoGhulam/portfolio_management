# Portfolio Management System

![Demo Image](demo_image.PNG)

This project is a web-based **Portfolio Management and Optimization Tool** built using **FastAPI** for the backend and **Plotly** for interactive visualizations.

It allows users to build and analyze investment portfolios using **Mean-Variance Optimization** from modern portfolio theory. Users can select assets, choose whether to include **short selling**, and generate an optimized portfolio based on risk-return trade-offs.

---

## Features

- Select multiple companies to invest in
- Option to enable/disable short selling
- Mean-Variance Optimization using `scipy`
- Efficient Frontier visualization
- Correlation heatmap between selected companies
- Interactive Plotly graphs
- Clickable efficient frontier points
    - View optimal portfolio details
    - See weights allocation
    - View individual asset risk & return
    - View portfolio-level risk & return

---

## Tech Stack
- **Backend:** FastAPI
- **Optimization:** SciPy (mean-variance optimization)
- **Frontend Visualization:** Plotly
- **Data Handling:** Pandas, NumPy

---

## Installation

1. **Clone the repository**

```bash
git clone https://github.com/RaoGhulam/portfolio_management.git
cd portfolio_management
```

2. **Create and activate a virtual environment (optional but recommended)**

```bash
python -m venv venv
source venv/bin/activate      # Linux/macOS
# venv\Scripts\activate       # Windows
```

3. **Install dependencies**

```bash
pip install -r requirements.txt
```

4. **Run Application**

```bash
uvicorn main:app --reload
```
