FROM python:3.13-slim

WORKDIR /app

# Install system dependencies if any are needed for Pillow or other libs
RUN apt-get update && apt-get install -y \
    libjpeg-dev \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend/

# Set environment variables
ENV FLASK_APP=backend.app:create_app
ENV FLASK_ENV=production
ENV PYTHONPATH=/app

EXPOSE 5000

# Run the app
CMD ["python", "backend/app.py"]
