# Builder stage
FROM node:24.13.0 AS builder

LABEL maintainer="ShuTing Hsu"
LABEL description="Fragments node.js microservice"

WORKDIR /app

ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false

# Copy dependency files first for better layer caching
COPY package*.json ./

# Install dependencies in a clean, reproducible way
RUN npm ci --omit=dev

# Copy only required application files
COPY ./src ./src
COPY ./tests/.htpasswd ./tests/.htpasswd

# Runtime stage
FROM node:24.13.0-slim

LABEL maintainer="ShuTing Hsu"
LABEL description="Fragments node.js microservice"

WORKDIR /app

ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false

COPY --from=builder /app /app

EXPOSE 8080

CMD ["npm", "start"]