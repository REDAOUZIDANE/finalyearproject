FROM node:18-slim

WORKDIR /app

# Copy package.json and install dependencies
COPY frontend/package*.json ./
RUN npm install

# Copy frontend code
COPY frontend/ .

EXPOSE 3000

# Start the dev server (standard for this kind of local setup)
# For production, we would use a multi-stage build with Nginx
CMD ["npm", "start"]
