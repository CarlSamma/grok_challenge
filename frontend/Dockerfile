# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages ./packages
COPY frontend ./frontend

RUN npm ci
RUN npm run build --workspace=@grok/frontend

# Runtime stage
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY packages ./packages
COPY --from=builder /app/frontend ./frontend
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npm", "start", "--workspace=@grok/frontend"]
