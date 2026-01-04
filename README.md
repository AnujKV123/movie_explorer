# 🎬 Movie Explorer Platform

A full‑stack movie exploration application built with **FastAPI** (backend) and **React + TypeScript** (frontend). The project is designed for clean architecture, developer productivity, and an easy local setup using **Docker Compose**.

---

## ✨ Features

* Browse movies with related actors, directors, and genres
* RESTful API with automatic interactive documentation
* Modern React frontend with TypeScript and Vite
* PostgreSQL database with predefined seed data
* Fully containerized development environment

---

## 🛠 Tech Stack

### Backend

* FastAPI
* SQLAlchemy (Async)
* PostgreSQL
* Pytest

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS

### Infrastructure

* Docker
* Docker Compose

---

## 🚀 Getting Started (Recommended: Docker)

### Prerequisites

* Docker & Docker Compose
* Git

### Setup

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd movie_explorer
   ```

2. Build and start all services:

   ```bash
   docker-compose up --build
   ```

This will start:

* PostgreSQL database on **5432**
* FastAPI backend on **8000**
* React frontend on **5173**

3. Open the application:

* Frontend: [http://localhost:5173](http://localhost:5173)
* Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🗄 Database Seeding

The database is automatically seeded when the backend container starts.

To re‑run the seed manually:

```bash
docker-compose exec backend python seed.py
```

Seeded data includes:

* Genres
* Directors
* Actors
* Movies with proper relationships

---

## 🧪 Running Tests

### Backend

```bash
docker-compose exec backend pytest
```

### Frontend

```bash
cd frontend
npm run test -- --run
```

> Tests are also executed automatically during Docker image builds.

---

## 🔌 API Overview

Base URL: `http://localhost:8000`

| Method | Endpoint     | Description    |
| ------ | ------------ | -------------- |
| GET    | /movies      | List movies    |
| GET    | /movies/{id} | Movie details  |
| GET    | /actors      | List actors    |
| GET    | /actors/{id} | Actor details  |
| GET    | /directors   | List directors |
| GET    | /genres      | List genres    |

Interactive documentation is available at `/docs`.

---

## ⚙️ Environment Variables

### Backend

* `DATABASE_URL` – PostgreSQL connection string
* `SECRET_KEY` – Application secret
* `DEBUG` – Enable debug mode

### Frontend

* `VITE_API_BASE_URL` – Backend API base URL

---

## 📁 Project Structure

```
movie_explorer/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/          # API routes
│   │   ├── core/         # Configuration & database
│   │   ├── models/       # Database models
│   │   └── schemas/      # Pydantic schemas
│   ├── main.py
│   ├── seed.py
│   └── pyproject.toml
├── frontend/             # React frontend
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

---

## 👨‍💻 Built By
Anuj Verma – [GitHub](https://github.com/AnujKV123) | [LinkedIn](https://www.linkedin.com/in/anujverma11)