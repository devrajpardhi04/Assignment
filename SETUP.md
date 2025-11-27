# Quick Setup Guide

## Prerequisites

1. **PostgreSQL** installed and running
2. **Node.js 18+** installed
3. **npm** or **yarn** package manager

## Step 1: Database Setup

```bash
# Create PostgreSQL database
createdb payments_db

# Or using psql:
psql postgres
CREATE DATABASE payments_db;
\q

# Run schema
psql payments_db < backend/src/database/schema.sql
```

## Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and update with your database credentials
cp env.example .env

# Edit .env file:
# - Update DB_HOST, DB_USER, DB_PASSWORD with your PostgreSQL credentials
# - Update JWT_SECRET to a secure random string

# Seed database with dummy data
npm run seed

# Start backend server
npm run dev
```

The backend should now be running on `http://localhost:3000`

## Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# The .env file is already configured for local development
# Update VITE_API_URL if your backend is on a different port

# Start frontend development server
npm run dev
```

The frontend should now be running on `http://localhost:5173`

## Step 4: Access the Application

1. Open your browser to `http://localhost:5173`
2. Login with one of these credentials:
   - **Admin**: `admin@example.com` / `admin123`
   - **Developer**: `developer@example.com` / `dev123`
   - **School Admin**: `school@example.com` / `school123`

## Troubleshooting

### Database Connection Error

- Ensure PostgreSQL is running: `pg_isready`
- Check your `.env` file has correct database credentials
- Verify database exists: `psql -l | grep payments_db`

### Port Already in Use

- Backend default port: 3000
- Frontend default port: 5173
- Change ports in `.env` files if needed

### Seed Script Fails

- Make sure schema.sql has been run first
- Check database connection settings
- Ensure you have enough disk space for seed data (creates ~1000 schools, thousands of students)

## Next Steps

- See `README.md` for full documentation
- Check `postman_collection.json` for API endpoints
- Review `k8s/` directory for Kubernetes deployment

