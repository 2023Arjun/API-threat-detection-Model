# API Threat Detection Research Project
**Author:** Arjun Gurung  
**Environment:** MacOS Intel 2018 / Ubuntu 22.04 (Docker)

## Project Overview
This project implements an unsupervised K-Means clustering model to detect API anomalies. 
It features a Node.js "Traffic Sensor" and a Python-based Machine Learning Dashboard.

## How to Run the Model
1. **Prerequisites:** Python 3.11, Node.js v24, and Streamlit.
2. **Setup:** 
   - Navigate to `/backend` and run `npm install`.
   - Run `pip install pandas scikit-learn matplotlib streamlit`.
3. **View Results (Immediate):**
   - Run `streamlit run dashboard.py` to see the Research Dashboard and Cluster Maps.
4. **Data Collection (Optional):**
   - Start the server: `node backend/src/app.js`.
   - Run tests: `python3 run_portfolio.py`.

## Folder Structure
- `/backend/src/app.js`: Node.js middleware for feature extraction.
- `/backend/src/api_logs`: Contains the 22,000+ quantitative records (Normal/Attack).
- `/tests`: Pytest suites for the 5 API profiles.
- `dashboard.py`: The Streamlit UI for research visualization.