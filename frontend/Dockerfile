# ============================================
# Frontend Dockerfile - Vue 3 + Vite
# ============================================

# ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Declare build-time arguments for Vite (baked in at build time)
ARG VITE_MIDTRANS_CLIENT_KEY
ARG VITE_GOOGLE_CLIENT_ID

# Expose as ENV so Vite picks them up during build
ENV VITE_MIDTRANS_CLIENT_KEY=$VITE_MIDTRANS_CLIENT_KEY
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build for production
RUN npm run build

# ---- Serve stage ----
FROM nginx:alpine AS production

# Copy built files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
