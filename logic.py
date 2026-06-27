import yfinance as yf
import pandas as pd
from datetime import datetime
import numpy as np
from scipy.optimize import minimize


def download_stock_data(
    tickers,
    start_date,
    end_date,
    interval="1d",
    auto_adjust=False,
):
    stock_data = {}

    for ticker in tickers:
        try:
            print(f"Downloading {ticker}...")

            df = yf.download(
                ticker,
                start=start_date,
                end=end_date,
                interval=interval,
                auto_adjust=auto_adjust,
                progress=False
            )

            if df.empty:
                print(f"No data found for {ticker}")
                continue

            stock_data[ticker] = df

            print(f"{ticker}: {len(df)} rows downloaded")

        except Exception as e:
            print(f"Error downloading {ticker}: {e}")

    return stock_data


def compute_returns(data):
    returns = pd.DataFrame()

    for ticker, df in data.items():
        if isinstance(df.columns, pd.MultiIndex):
            df.columns = df.columns.droplevel(1)

        returns[ticker] = df["Close"].pct_change()

    returns = returns.dropna()
    return returns


def efficient_frontier(tickers, allow_short=False):

    end_date = datetime.today().strftime("%Y-%m-%d")
    start_date = (datetime.today() - pd.DateOffset(years=5)).strftime("%Y-%m-%d")

    data = download_stock_data(
        tickers,
        start_date,
        end_date,
        interval="1d",
        auto_adjust=True
    )

    returns = compute_returns(data)

    mu_series = returns.mean() * 252
    cov_matrix = returns.cov() * 252

    assets = mu_series.index
    n = len(assets)

    mu = mu_series.values
    cov = cov_matrix.values

    # Individual asset metrics
    asset_vol = np.sqrt(np.diag(cov))
    asset_stats = [
        {
            "asset": asset,
            "return": float(mu[i]),
            "risk": float(asset_vol[i]),
        }
        for i, asset in enumerate(assets)
    ]

    def portfolio_return(w):
        return np.dot(w, mu)

    def portfolio_vol(w):
        return np.sqrt(np.dot(w.T, cov @ w))

    constraints = [{"type": "eq", "fun": lambda w: np.sum(w) - 1}]
    bounds = None if allow_short else [(0, 1)] * n

    w0 = np.ones(n) / n
    num_portfolios = 5

    target_returns = np.linspace(mu.min(), mu.max(), num_portfolios)

    portfolios = []

    for i, r in enumerate(target_returns):
        constraints_r = constraints + [
            {"type": "eq", "fun": lambda w, r=r: np.dot(w, mu) - r}
        ]

        opt = minimize(
            portfolio_vol,
            w0,
            method="SLSQP",
            bounds=bounds,
            constraints=constraints_r,
        )

        if opt.success:
            portfolios.append({
                "id": i,
                "return": float(portfolio_return(opt.x)),
                "risk": float(portfolio_vol(opt.x)),
                "weights": opt.x.tolist(),
            })

    return {
        "assets": asset_stats,
        "portfolios": portfolios,
        "covariance_matrix": cov_matrix.to_dict(),
    }