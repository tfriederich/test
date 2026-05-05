# Projects Admin - Soft Delete

A full-stack application with soft delete functionality for managing projects.

## Architecture

- **Backend**: Express.js + Knex.js (MySQL)
- **Frontend**: React (Vite)

## Features

- Projects CRUD with soft delete (`deleted_at` column)
- Restore archived projects via `POST /api/projects/:id/restore`
- Admin dashboard with tabbed view: Active Projects vs Archived

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List active projects |
| GET | `/api/projects/archived` | List archived projects |
| GET | `/api/projects/:id` | Get single project |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Soft delete (archive) |
| POST | `/api/projects/:id/restore` | Restore archived project |

## Setup

### Backend

```bash
cd backend
npm install
# Configure .env or environment variables for MySQL connection
npm run migrate
npm run seed  # optional: load sample data
npm start     # runs on port 4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # runs on port 3000, proxies /api to backend
```

## Database Schema

```sql
CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(255) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_deleted_at (deleted_at)
);
```

The `deleted_at` column enables soft delete - when non-null, the project is considered archived.
