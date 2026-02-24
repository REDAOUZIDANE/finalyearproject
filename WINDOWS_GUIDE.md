# Technical Documentation - Windows Portable Executable

This guide explains how to generate a "One-Click" portable version of the WMS DOUNITEX application on Windows.

## 1. Prerequisites (For the Developer)

Before building the executable, ensure your Windows machine has:
- **Python 3.10+**: Download from [python.org](https://www.python.org/).
- **Node.js**: Download from [nodejs.org](https://nodejs.org/).

## 2. Generate the Executable

1. Open the project folder (`WMS DOUNITEX`).
2. Double-click the file named `build_exe.bat`.
3. The script will automatically:
   - Check your Python and Node.js installations.
   - Create a virtual environment and install all dependencies.
   - Compile the React frontend into production files.
   - Use **PyInstaller** to bundle everything into a single folder.
4. Wait for the process to complete (it will say "SUCCESS!").

## 3. Deployment (For the End User)

Once the build is finished, you will find a new folder:
`dist\WMS_DOUNITEX\`

To share the application:
1. Copy or ZIP the **entire** `WMS_DOUNITEX` folder.
2. Send it to the other machine.
3. The user simply needs to double-click `LAUNCH_WMS.bat` inside that folder.

## 4. Key Technical Features for Portability

- **No Installation Required**: The end-user does NOT need Python or Node.js. All libraries are bundled inside.
- **Data Persistence**: The application is configured to save the database (`dounitex_stock.db`) and `uploads` folder in the same directory where the `.exe` is located. This ensures your data is never lost, even if you move the folder.
- **One-Click Startup**: `LAUNCH_WMS.bat` starts the backend server and opens the browser automatically.

## 5. Troubleshooting on Windows

- **Antivirus**: Some antivirus programs might flag new `.exe` files. If this happens, add an exclusion for the folder.
- **Path Issues**: Avoid running the app from a path that contains special characters or emojis.
- **Firewall**: When first run, Windows may ask for permission to allow the application on the network. Select "Allow access" to enable local network connections (e.g., from a phone).
