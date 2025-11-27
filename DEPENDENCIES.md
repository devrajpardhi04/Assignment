# Project Dependencies

Complete list of all dependencies for the Payments Reporting Engine + Dashboard project.

## Backend Dependencies

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **express** | ^4.18.2 | Web framework for Node.js |
| **pg** | ^8.11.3 | PostgreSQL client for Node.js |
| **bcrypt** | ^5.1.1 | Password hashing library |
| **jsonwebtoken** | ^9.0.2 | JWT authentication tokens |
| **cors** | ^2.8.5 | Cross-Origin Resource Sharing middleware |
| **dotenv** | ^16.3.1 | Environment variable management |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **nodemon** | ^3.0.2 | Auto-restart server during development |

### Total Backend Dependencies: 7 packages

---

## Frontend Dependencies

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **react** | ^18.2.0 | React library for building user interfaces |
| **react-dom** | ^18.2.0 | React DOM renderer |
| **react-router-dom** | ^6.20.0 | Client-side routing for React |
| **axios** | ^1.6.2 | HTTP client for API requests |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **@types/react** | ^18.2.42 | TypeScript types for React |
| **@types/react-dom** | ^18.2.17 | TypeScript types for React DOM |
| **typescript** | ^5.3.2 | TypeScript compiler |
| **tailwindcss** | ^3.3.6 | Utility-first CSS framework |
| **autoprefixer** | ^10.4.16 | PostCSS plugin for vendor prefixes |
| **postcss** | ^8.4.32 | CSS transformation tool |
| **vite** | ^5.0.5 | Next-generation frontend build tool |
| **@vitejs/plugin-react** | ^4.2.0 | Vite plugin for React |

### Total Frontend Dependencies: 12 packages

---

## Dependency Summary

### By Category

#### Backend Core
- **express**: Web server framework
- **pg**: PostgreSQL database driver
- **dotenv**: Environment configuration

#### Backend Security
- **bcrypt**: Password hashing
- **jsonwebtoken**: Authentication tokens
- **cors**: CORS policy management

#### Frontend Core
- **react**: UI library
- **react-dom**: DOM rendering
- **react-router-dom**: Routing

#### Frontend Build & Dev Tools
- **vite**: Build tool and dev server
- **typescript**: Type safety
- **tailwindcss**: Styling framework
- **postcss**: CSS processing
- **autoprefixer**: CSS vendor prefixes

#### Frontend HTTP
- **axios**: HTTP client for API calls

#### Type Definitions
- **@types/react**: React TypeScript types
- **@types/react-dom**: React DOM TypeScript types

#### Development Tools
- **nodemon**: Backend auto-reload

---

## Installation

### Backend

```bash
cd backend
npm install
```

This will install:
- express@^4.18.2
- pg@^8.11.3
- bcrypt@^5.1.1
- jsonwebtoken@^9.0.2
- cors@^2.8.5
- dotenv@^16.3.1
- nodemon@^3.0.2 (dev)

### Frontend

```bash
cd frontend
npm install
```

This will install:
- react@^18.2.0
- react-dom@^18.2.0
- react-router-dom@^6.20.0
- axios@^1.6.2
- @types/react@^18.2.42 (dev)
- @types/react-dom@^18.2.17 (dev)
- typescript@^5.3.2 (dev)
- tailwindcss@^3.3.6 (dev)
- autoprefixer@^10.4.16 (dev)
- postcss@^8.4.32 (dev)
- vite@^5.0.5 (dev)
- @vitejs/plugin-react@^4.2.0 (dev)

---

## Version Compatibility

- **Node.js**: 18+ required
- **PostgreSQL**: 12+ required
- **npm**: 8+ recommended (for lock file compatibility)

---

## Security Notes

- All production dependencies are actively maintained
- Passwords are hashed using bcrypt (10 rounds)
- JWT tokens are used for authentication
- CORS is configured for security
- Environment variables are used for sensitive data

---

## License Information

All dependencies are open-source and compatible with MIT license:
- Express: MIT
- React: MIT
- PostgreSQL driver: MIT
- All other dependencies: Various open-source licenses (MIT, ISC, Apache 2.0)

---

## Updating Dependencies

To update dependencies:

```bash
# Backend
cd backend
npm update

# Frontend
cd frontend
npm update
```

To check for outdated packages:

```bash
npm outdated
```

---

**Last Updated**: Based on package.json files in the repository

