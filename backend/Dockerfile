# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages ./packages
COPY backend ./backend

RUN npm ci
RUN npm run build --workspace=@grok/backend

# Runtime stage
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY packages ./packages
COPY backend ./backend

RUN npm ci --only=production

EXPOSE 3001

CMD ["node", "backend/dist/main.js"]
