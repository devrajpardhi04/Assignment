# Complete Setup Guide - Payments Reporting Backend

This guide will walk you through setting up and running the project from scratch.

## Prerequisites - What You Need to Install

### 1. **Node.js (Version 18 or higher)**
   - Download from: https://nodejs.org/
   - Choose the LTS (Long Term Support) version
   - During installation, make sure to check "Add to PATH"
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```
   - You should see version numbers (e.g., v18.x.x and 9.x.x)

### 2. **PostgreSQL Database (Version 12 or higher)**
   - Download from: https://www.postgresql.org/download/windows/
   - Or use the installer: https://www.postgresql.org/download/windows/
   - During installation:
     - Remember the password you set for the `postgres` user (default username)
     - Default port is 5432 (keep this unless you have a conflict)
   - Verify installation:
     ```bash
     psql --version
     ```
   - **Alternative**: If you prefer a GUI, install pgAdmin (comes with PostgreSQL installer)

### 3. **Git (Optional but recommended)**
   - Download from: https://git-scm.com/download/win
   - Already installed if you're using this project

---

## Step-by-Step Setup Process

### **Step 1: Verify Prerequisites**

Open PowerShell or Command Prompt and verify:

```powershell
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
psql --version    # Should show PostgreSQL version
```

If any command fails, install the missing software first.

---

### **Step 2: Start PostgreSQL Service**

On Windows, PostgreSQL runs as a Windows service. Make sure it's running:

1. Press `Win + R`, type `services.msc`, press Enter
2. Find "postgresql" service
3. Right-click → Start (if not running)
4. Or use PowerShell (as Administrator):
   ```powershell
   Start-Service postgresql-x64-14  # Version number may vary
   ```

---

### **Step 3: Create the Database**

Open PowerShell and run:

```powershell
# Option 1: Using createdb command (if available)
createdb payments_db

# Option 2: Using psql (if createdb doesn't work)
psql -U postgres
# Then in psql prompt:
CREATE DATABASE payments_db;
\q
```

**Note**: You'll be prompted for the PostgreSQL password you set during installation.

---

### **Step 4: Set Up Backend**

1. **Navigate to backend folder:**
   ```powershell
   cd backend
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```
   This will install all required packages (express, pg, bcrypt, jsonwebtoken, etc.)

3. **Create environment file:**
   ```powershell
   copy env.example .env
   ```

4. **Edit the .env file:**
   - Open `backend\.env` in a text editor
   - Update these values:
     ```
     DB_HOST=localhost
     DB_PORT=5432
     DB_NAME=payments_db
     DB_USER=postgres
     DB_PASSWORD=your_postgres_password_here
     PORT=3000
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     ```
   - Replace `your_postgres_password_here` with the password you set during PostgreSQL installation
   - The JWT_SECRET can be any random string (keep it secret)

5. **Create database tables:**
   ```powershell
   psql -U postgres -d payments_db -f src\database\schema.sql
   ```
   You'll be prompted for the PostgreSQL password.

6. **Seed the database with sample data:**
   ```powershell
   npm run seed
   ```
   This creates sample schools, students, and transactions for testing.

7. **Start the backend server:**
   ```powershell
   npm run dev
   ```
   You should see: `Server running on port 3000` or similar.

   **Keep this terminal window open!**

---

### **Step 5: Set Up Frontend**

Open a **NEW** PowerShell/Command Prompt window (keep backend running):

1. **Navigate to frontend folder:**
   ```powershell
   cd frontend
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```
   This will install React, TypeScript, Vite, and other frontend packages.

3. **Create environment file:**
   ```powershell
   copy env.example .env
   ```

4. **Verify the .env file:**
   - Open `frontend\.env`
   - It should contain:
     ```
     VITE_API_URL=http://localhost:3000/api
     ```
   - This is already correct for local development, no changes needed.

5. **Start the frontend development server:**
   ```powershell
   npm run dev
   ```
   You should see something like:
   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:5173/
   ```

   **Keep this terminal window open too!**

---

### **Step 6: Access the Application**

1. Open your web browser
2. Navigate to: **http://localhost:5173**
3. You should see the login page

---

### **Step 7: Login and Test**

Use these test credentials (created by the seed script):

- **Admin User:**
  - Email: `admin@example.com`
  - Password: `admin123`

- **Developer User:**
  - Email: `developer@example.com`
  - Password: `dev123`

- **School Admin:**
  - Email: `school@example.com`
  - Password: `school123`

---

## 🛠️ Troubleshooting

### **Problem: "psql: command not found"**
**Solution**: Add PostgreSQL to your PATH:
1. Find PostgreSQL installation (usually `C:\Program Files\PostgreSQL\14\bin`)
2. Add it to System Environment Variables → Path

### **Problem: "Cannot connect to database"**
**Solutions**:
- Verify PostgreSQL service is running (Step 2)
- Check your `.env` file has correct password
- Try connecting manually: `psql -U postgres` (test password)

### **Problem: "Port 3000 already in use"**
**Solution**: 
- Change `PORT=3000` to `PORT=3001` in `backend\.env`
- Update `VITE_API_URL=http://localhost:3001/api` in `frontend\.env`

### **Problem: "Port 5173 already in use"**
**Solution**: Vite will automatically use the next available port (5174, 5175, etc.)

### **Problem: "npm install fails"**
**Solutions**:
- Make sure you have Node.js 18+ installed
- Try deleting `node_modules` folder and `package-lock.json`, then run `npm install` again
- Check your internet connection

### **Problem: "Schema.sql fails to run"**
**Solution**: 
- Make sure database `payments_db` exists
- Check you're using the correct PostgreSQL user and password
- Try running the SQL file manually in pgAdmin

---

## 📁 Project Structure Summary

```
payments-reporting-backend/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── server.js    # Main server file
│   │   └── database/    # Schema and seed scripts
│   └── .env            # Backend configuration (you create this)
│
├── frontend/            # React + TypeScript UI
│   ├── src/
│   │   └── components/  # React components
│   └── .env            # Frontend configuration (you create this)
│
└── README.md           # Full documentation
```

---

## Quick Checklist

Before running, make sure:
- [ ] Node.js 18+ installed
- [ ] PostgreSQL installed and running
- [ ] Database `payments_db` created
- [ ] Backend dependencies installed (`npm install` in backend/)
- [ ] Backend `.env` file created and configured
- [ ] Database schema loaded
- [ ] Database seeded with sample data
- [ ] Frontend dependencies installed (`npm install` in frontend/)
- [ ] Frontend `.env` file created
- [ ] Backend server running on port 3000
- [ ] Frontend server running on port 5173

---

## 🎯 Next Steps

Once everything is running:
1. Explore the admin dashboard at http://localhost:5173
2. Try different user roles (admin, developer, school_admin)
3. Check the API endpoints using the Postman collection (`postman_collection.json`)
4. Read `README.md` for detailed documentation

---

## 💡 Development Tips

- **Backend**: Uses `nodemon` for auto-restart on file changes
- **Frontend**: Uses Vite for fast hot-reload during development
- **Database**: All queries use parameterized statements for security
- **Authentication**: JWT tokens are used for API authentication

---

## 🐳 Optional: Docker Setup

If you prefer using Docker instead of local installation:

```powershell
# Build and run backend
cd backend
docker build -t payments-backend .
docker run -p 3000:3000 --env-file .env payments-backend

# Build and run frontend (in another terminal)
cd frontend
docker build -t payments-frontend .
docker run -p 80:80 payments-frontend
```

**Note**: You'll still need PostgreSQL running locally or in Docker.

---

## 📞 Need Help?

- Check `README.md` for detailed documentation
- Review `SETUP.md` for alternative setup methods
- Check the Postman collection for API examples

