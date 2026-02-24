"""
WMS DOUNITEX - Docker Launcher for Windows
Automatically handles:
  - Docker Desktop startup
  - Port conflict resolution (kills anything on 5000 or 3000)
  - Container startup
  - Health check before opening browser
"""
import subprocess
import time
import webbrowser
import sys
import os
import socket

PORTS_TO_FREE = [5000, 3000]
APP_URL = "http://localhost:3000"
HEALTH_URL = "http://localhost:5000/health"
MAX_WAIT_SECONDS = 60

def print_header():
    print("=" * 50)
    print("   WMS DOUNITEX - Lanceur Docker Windows")
    print("=" * 50)
    print()

def run(command, check=True):
    try:
        result = subprocess.run(
            command, shell=True, check=check,
            capture_output=True, text=True
        )
        return True, result.stdout.strip()
    except subprocess.CalledProcessError as e:
        return False, (e.stderr or e.stdout or "Unknown error").strip()

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(("localhost", port)) == 0

def free_ports():
    """Kill any process using our required ports on Windows."""
    for port in PORTS_TO_FREE:
        if is_port_in_use(port):
            print(f"   [!] Port {port} is busy. Freeing it...")
            # Windows: find PID and kill it
            ok, out = run(
                f'for /f "tokens=5" %a in (\'netstat -aon ^| findstr ":{port}"\') do taskkill /F /PID %a',
                check=False
            )
            if not ok:
                # Fallback: try PowerShell
                run(
                    f'powershell -Command "Get-Process -Id (Get-NetTCPConnection -LocalPort {port}).OwningProcess | Stop-Process -Force"',
                    check=False
                )
            time.sleep(1)
            if is_port_in_use(port):
                print(f"   [!] Could not free port {port}. Please close the app using it manually.")
            else:
                print(f"   [OK] Port {port} is now free.")
        else:
            print(f"   [OK] Port {port} is available.")

def start_docker_desktop():
    """Start Docker Desktop if it's not already running."""
    # Common Docker Desktop installation paths
    paths = [
        r"C:\Program Files\Docker\Docker\Docker Desktop.exe",
        r"C:\Program Files (x86)\Docker\Docker\Docker Desktop.exe",
        os.path.expandvars(r"%LOCALAPPDATA%\Docker\Docker Desktop.exe"),
    ]
    for path in paths:
        if os.path.exists(path):
            print(f"   Starting Docker Desktop from {path}...")
            subprocess.Popen([path])
            return True
    return False

def wait_for_docker(max_wait=60):
    """Wait until Docker daemon is responsive."""
    print(f"   Waiting for Docker to start (up to {max_wait}s)...")
    for i in range(max_wait):
        ok, _ = run("docker info", check=False)
        if ok:
            return True
        sys.stdout.write(f"\r   [{i+1}/{max_wait}s] Waiting...")
        sys.stdout.flush()
        time.sleep(1)
    print()
    return False

def wait_for_backend(max_wait=MAX_WAIT_SECONDS):
    """Wait until the backend health endpoint responds."""
    print(f"   Waiting for backend (up to {max_wait}s)...")
    for i in range(max_wait):
        if is_port_in_use(5000):
            # Try HTTP connection
            try:
                import urllib.request
                urllib.request.urlopen(HEALTH_URL, timeout=2)
                print(f"\r   [OK] Backend is ready!            ")
                return True
            except Exception:
                pass
        sys.stdout.write(f"\r   [{i+1}/{max_wait}s] Waiting for backend...")
        sys.stdout.flush()
        time.sleep(1)
    print()
    return False

def main():
    print_header()

    # ── Step 1: Check/Start Docker ─────────────────────────────────
    print("[1/4] Checking Docker Desktop...")
    ok, _ = run("docker info", check=False)
    if not ok:
        print("   Docker is not running. Attempting to start Docker Desktop...")
        started = start_docker_desktop()
        if not started:
            print()
            print("   [ERROR] Docker Desktop was not found on this machine.")
            print("   Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/")
            input("\n   Press Enter to exit...")
            sys.exit(1)
        if not wait_for_docker(max_wait=90):
            print()
            print("   [ERROR] Docker Desktop did not start in time.")
            print("   Please start Docker Desktop manually and try again.")
            input("\n   Press Enter to exit...")
            sys.exit(1)
    print("   [OK] Docker is running.")

    # ── Step 2: Free ports ─────────────────────────────────────────
    print()
    print("[2/4] Freeing ports 5000 and 3000...")
    free_ports()

    # ── Step 3: Start containers ───────────────────────────────────
    print()
    print("[3/4] Starting WMS containers...")
    ok, out = run("docker-compose up -d", check=False)
    if not ok:
        print(f"   [ERROR] Failed to start containers:")
        print(f"   {out}")
        input("\n   Press Enter to exit...")
        sys.exit(1)
    print("   [OK] Containers started.")

    # ── Step 4: Wait for backend & open browser ─────────────────────
    print()
    print("[4/4] Waiting for application to be ready...")
    if wait_for_backend():
        print()
        print(f"   Opening {APP_URL} ...")
        webbrowser.open(APP_URL)
    else:
        print("   [WARNING] Backend took too long. Opening browser anyway...")
        webbrowser.open(APP_URL)

    print()
    print("=" * 50)
    print("   WMS DOUNITEX is running!")
    print(f"   URL: {APP_URL}")
    print("   To stop: run 'docker-compose down' in the project folder")
    print("=" * 50)
    time.sleep(5)

if __name__ == "__main__":
    main()
