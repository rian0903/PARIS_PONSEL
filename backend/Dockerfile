# ============================================
# Backend Dockerfile - Express.js + Prisma
# ============================================

FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies needed for bcrypt (native module) and prisma
RUN apk add --no-cache python3 make g++ openssl

# Copy package files first (layer caching)
COPY package*.json ./

# Install all dependencies (including devDependencies for prisma CLI)
RUN npm ci

# Copy the rest of the source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Make entrypoint executable
RUN chmod +x /app/entrypoint.sh

# Expose backend port
EXPOSE 3000

# Start the server (runs migrations first, then starts)
CMD ["/bin/sh", "/app/entrypoint.sh"]
