# WMS DOUNITEX - Running on Windows

This guide provides step-by-step instructions to set up and run the WMS DOUNITEX application on a Windows machine.

## Prerequisites

Before you begin, ensure you have the following installed:

1.  **Python 3.10 or higher**
    *   Download: [python.org](https://www.python.org/downloads/windows/)
    *   **IMPORTANT**: During installation, check the box **"Add Python to PATH"**.
2.  **Node.js (LTS version)**
    *   Download: [nodejs.org](https://nodejs.org/en/download/)
    *   This is required for the React frontend.

---

---

## Standalone Executable (New!)

You can now create a single `.exe` file that contains both the backend and frontend. This is the easiest way to share the application.

1.  **Run the build script**: Double-click on `build_exe.bat`.
2.  **Wait for completion**: The script will install build tools, compile the frontend, and bundle everything.
3.  **Find your executable**: once finished, you will find the app in:
    `dist\WMS_DOUNITEX\WMS_DOUNITEX.exe`
4.  **Run it**: Simply double-click `WMS_DOUNITEX.exe` to start the system.

---

## Standard Run (Recommended)

The project includes an automated script that handles everything for you.

1.  **Open the project folder**: Navigate to the `WMS DOUNITEX` folder in File Explorer.
2.  **Run the script**: Double-click on `run_wms.bat`.
3.  **What the script does**:
    *   Validates Python and Node.js installations.
    *   Creates a database backup for safety.
    *   Creates a virtual environment (`venv`) if it doesn't exist.
    *   Installs all Python dependencies.
    *   Installs all Node.js dependencies (first run only).
    *   Starts the **Backend** (API) and **Frontend** (UI) in separate minimized windows.
    *   Opens your default browser to `http://localhost:3000`.

> [!TIP]
> Do not close the minimized terminal windows while using the application. You can close them when you're finished.

---

## Docker Run (Alternative)

If you have **Docker Desktop** installed, you can run the application in a containerized environment.

1.  Open a terminal (PowerShell or CMD) in the project folder.
2.  Run the following command:
    ```bash
    docker-compose up --build
    ```
3.  Access the app at `http://localhost:3000`.

---

## Manual Run (Troubleshooting)

If the script fails, you can run the components manually:

### 1. Backend Setup
```powershell
# Create venv
python -m venv venv
# Activate venv
.\venv\Scripts\activate
# Install requirements
pip install -r requirements.txt
# Run app
python backend/app.py
```

### 2. Frontend Setup
```powershell
cd frontend
# Install dependencies
npm install
# Start app
npm start
```

---

## Common Issues & Fixes

*   **'python' is not recognized**: Ensure Python is installed and added to your system's PATH.
*   **Missing `venv` folder**: The `.bat` script will create this automatically, but if it fails, run `python -m venv venv` manually.
*   **Port 3000 or 5000 already in use**: Close any other applications that might be using these ports (e.g., other development projects).

---

## Database Backups
Every time you run `run_wms.bat`, a backup of your database is created in the `backups/` folder. This ensures your stock data is safe.
