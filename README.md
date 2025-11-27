# Payments Reporting Engine + Dashboard

A comprehensive payments reporting system with admin dashboard and developer portal, built with Node.js backend and React frontend. This system is designed to handle millions of records with efficient querying and role-based access control.

## 🏗️ Architecture Overview

```
┌─────────────────┐         ┌──────────────────┐
│   Frontend      │────────▶│    Backend       │
│  (React + TS)   │         │   (Node.js +     │
│                 │         │    Express)      │
└─────────────────┘         └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │   PostgreSQL     │
                            │     Database     │
                            └──────────────────┘
```

## ✨ Features

- **Admin Dashboard**: View total fees, collected fees, and transaction metrics with advanced filtering
- **Developer Portal**: View failed transactions with detailed debug information
- **Authorization System**: Role-based access control (admin, developer, school_admin) with field-level filtering
- **Scalable Design**: Optimized for millions of records with proper indexing and efficient queries
- **Docker & Kubernetes Ready**: Complete containerization and K8s deployment manifests included
- **Postman Collection**: Ready-to-use API documentation for testing

## 📋 Prerequisites

- **Node.js** 18+ 
- **PostgreSQL** 12+
- **Docker** (optional, for containerization)
- **Kubernetes** (optional, for deployment)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd payments-reporting-backend
```

### 2. Database Setup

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

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment variables
cp env.example .env

# Edit .env file with your database credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=payments_db
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your-secret-key

# Seed database with dummy data (~1000 schools)
npm run seed

# Start backend server
npm run dev
```

Backend will run on `http://localhost:3000`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp env.example .env

# Edit .env if needed (default: http://localhost:3000/api)

# Start frontend development server
npm run dev
```

Frontend will run on `http://localhost:5173`

### 5. Access the Application

Open your browser to `http://localhost:5173` and login with:

- **Admin**: `admin@example.com` / `admin123`
- **Developer**: `developer@example.com` / `dev123`
- **School Admin**: `school@example.com` / `school123`

## 📁 Project Structure

```
payments-reporting-backend/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Route handlers (auth, admin, developer)
│   │   ├── database/        # Schema, seed scripts
│   │   ├── middleware/      # Authentication & authorization
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Field filtering utilities
│   │   └── server.js        # Express server entry point
│   ├── Dockerfile
│   ├── package.json
│   └── env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # React components (Login, Dashboard, etc.)
│   │   ├── services/        # API client services
│   │   ├── types/           # TypeScript type definitions
│   │   ├── App.tsx          # Main app component
│   │   ├── index.tsx        # Entry point
│   │   └── vite-env.d.ts    # Vite type declarations
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── env.example
├── k8s/                     # Kubernetes deployment manifests
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   └── secrets.yaml
├── postman_collection.json  # Postman API collection
├── .gitignore
├── README.md
└── DEPENDENCIES.md          # Complete dependencies list
```

## 🗄️ Database Schema

### Tables

1. **schools**: School information
2. **students**: Student details linked to schools
3. **fee_bills**: Fee bills for students
4. **transaction_status**: Transaction records with payment status and debug info
5. **users**: Authentication users with roles

### Indexes

All foreign keys and frequently queried fields are indexed:
- `idx_students_school_id`
- `idx_fee_bills_student_id`
- `idx_fee_bills_school_id`
- `idx_transaction_status_status`
- `idx_transaction_status_date`
- `idx_transaction_status_payment_method`
- And more...

See `backend/src/database/schema.sql` for complete schema.

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email and password

### Admin Endpoints
- `GET /api/admin/dashboard-metrics` - Get dashboard metrics
  - Query params: `startDate`, `endDate`, `schoolId`, `grade`, `paymentMethod`
- `GET /api/admin/transactions` - Get transactions list
  - Query params: `startDate`, `endDate`, `schoolId`, `grade`, `paymentMethod`, `status`, `page`, `limit`
- `GET /api/admin/transactions/:id` - Get transaction details

### Developer Endpoints
- `GET /api/developer/failed-transactions` - Get failed transactions with debug info
  - Query params: `startDate`, `endDate`, `paymentMethod`, `page`, `limit`

**Note**: All endpoints except `/api/auth/login` require Bearer token authentication.

See `postman_collection.json` for complete API documentation with examples.

## 🔐 Authorization System

### Roles

1. **admin**: Full access to all fields and endpoints
2. **developer**: Access to developer portal and debug information
3. **school_admin**: Limited access to school-specific data

### Field-Level Access Control

Fields are automatically filtered based on user role:

- **admin**: All fields visible (full access)
- **developer**: Transaction fields + debug_info (for debugging)
- **school_admin**: Limited fields (no sensitive data like payment gateway refs)

### Implementation

- JWT-based authentication
- Role-based middleware for endpoint access
- Field-level filtering in response middleware
- See `backend/src/utils/fieldFilter.js` for permission mapping

## 🐳 Docker Deployment

### Backend

```bash
cd backend
docker build -t payments-backend .
docker run -p 3000:3000 --env-file .env payments-backend
```

### Frontend

```bash
cd frontend
docker build -t payments-frontend .
docker run -p 80:80 payments-frontend
```

### Docker Compose (Optional)

Create `docker-compose.yml` in root:

```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: payments_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DB_HOST: db
      DB_NAME: payments_db
      DB_USER: postgres
      DB_PASSWORD: postgres
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

Run: `docker-compose up`

## ☸️ Kubernetes Deployment

Deploy using the manifests in `k8s/` directory:

```bash
# Create secrets first (update with your values)
kubectl apply -f k8s/secrets.yaml

# Deploy backend
kubectl apply -f k8s/backend-deployment.yaml

# Deploy frontend
kubectl apply -f k8s/frontend-deployment.yaml
```

**Note**: Update `k8s/secrets.yaml` with your actual database credentials and JWT secret before deploying.

## ☁️ AWS Services Recommendation

### Minimal Production Architecture

1. **Compute**: 
   - **EKS** (Elastic Kubernetes Service) with Fargate for container orchestration
   - OR **ECS on Fargate** for simpler setup

2. **Database**: 
   - **RDS PostgreSQL** (Multi-AZ for high availability)
   - Enable automated backups
   - Configure read replicas for scaling reporting queries

3. **Storage**: 
   - **S3** for static frontend assets (if not using container registry)
   - **EFS** if shared storage needed

4. **Networking**:
   - **Application Load Balancer (ALB)** for routing
     - Route `/api/*` to backend service
     - Route `/*` to frontend service
   - **Security Groups** for network security
   - **VPC** with public/private subnets

5. **Security**:
   - **Secrets Manager** for sensitive credentials (DB passwords, JWT secrets)
   - **IAM roles** for service authentication
   - **WAF** for API protection (optional)

### Configuration Strategy

- Store all secrets in AWS Secrets Manager
- Use environment variables in EKS/ECS task definitions
- Configure ALB health checks
- Enable CloudWatch for monitoring and logging
- Set up CloudWatch alarms for errors and performance

## ⚡ Performance Considerations

### Optimizations Implemented

- **Indexing**: All foreign keys and filter fields are indexed
- **Query Optimization**: Uses parameterized queries and efficient JOINs
- **Connection Pooling**: PostgreSQL connection pool (max 20 connections)
- **Pagination**: All list endpoints support pagination

### For Millions of Records

- **Partitioning**: Consider partitioning `transaction_status` table by date
- **Read Replicas**: Use PostgreSQL read replicas for reporting queries
- **Caching**: Implement Redis for frequently accessed metrics
- **CDN**: Use CloudFront for frontend static assets

## 🧪 Testing

### API Testing

Import `postman_collection.json` into Postman for API testing.

### Environment Variables

Backend (`.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=payments_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

Frontend (`.env`):
```env
VITE_API_URL=http://localhost:3000/api
```

## 📦 Dependencies

See [DEPENDENCIES.md](./DEPENDENCIES.md) for complete list of all dependencies.

## 🔧 Development Scripts

### Backend

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with dummy data

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📝 Notes

- Database seed script creates ~1000 schools with thousands of students and transactions
- Default login credentials are for development only - change in production
- JWT tokens expire after 24 hours
- All passwords are hashed using bcrypt
- Field-level access is enforced automatically by middleware

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for your purposes.

## 🐛 Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check `.env` file has correct credentials
- Verify database exists: `psql -l | grep payments_db`

### Port Already in Use
- Backend default: 3000
- Frontend default: 5173
- Change ports in `.env` files if needed

### Seed Script Fails
- Make sure schema.sql has been run first
- Check database connection settings
- Ensure sufficient disk space

## 📞 Support

For issues or questions, please open an issue in the GitHub repository.

---

**Built with ❤️ using Node.js, Express, React, TypeScript, and PostgreSQL**
