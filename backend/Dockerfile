# Stage 1: Base - Setup environment and dependencies
FROM python:3.11-slim as base

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

# Install poetry
RUN pip install poetry && poetry config virtualenvs.create false

# Copy dependency files
COPY pyproject.toml poetry.lock* ./

# Stage 2: Testing - Install ALL dependencies and run tests
FROM base as tester

# Install all dependencies (including dev/testing tools)
RUN poetry install --no-root --no-interaction --no-ansi

# Copy the application code and tests
COPY . .

# RUN THE TESTS: The build will fail here if tests fail
# We use sqlite memory for build-time tests to avoid needing a live Postgres container
RUN pytest

# Stage 3: Final - Production-ready image
FROM base as final

# Install only production dependencies
RUN poetry install --without dev --no-root --no-interaction --no-ansi

# Copy the application code from the tester stage or local
COPY . .

# Ensure entrypoint permissions
RUN chmod +x /app/entrypoint.sh

EXPOSE 8000

CMD ["/app/entrypoint.sh"]