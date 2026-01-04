# Stage 1: Install dependencies
FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
# Note: Using 'ci' instead of 'install' is better for Docker to ensure lockfile consistency
RUN npm install

# Stage 2: Lint and Test
FROM base AS test
COPY . .
# Run linting
RUN npm run lint
# Run tests in CI mode
RUN npm run test -- --run

# Stage 3: Development Image
FROM test AS runner
WORKDIR /app
EXPOSE 5173

# Ensure Vite listens on all network interfaces
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]