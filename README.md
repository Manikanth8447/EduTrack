# EduTrack — Student Management System

A full-stack student management platform built during my training at my first software company as a Java Developer.

## Tech Stack
- **Frontend** — React.js
- **Backend** — Spring Boot 2.7.18 (Java 8)
- **Database** — MongoDB

## Features
- Student CRUD with validation
- Course management
- Pagination and filtering
- CSV export
- Analytics dashboard with MongoDB aggregation pipelines
- Reports — top/weak performers, course rankings
- JWT authentication with role-based access (ADMIN / VIEWER)
- Dark mode
- Responsive mobile UI

## Project Structure
```
EduTrack/
├── student-management-backend/    # Spring Boot
└── student-management-frontend/   # React
```

## Setup

### Backend
1. Import into Eclipse as Maven project
2. Create `src/main/resources/application.properties`:
```
spring.data.mongodb.uri=mongodb://localhost:27017/studentdb
server.port=8080
```
3. Run `StudentManagementBackendApplication.java`

### Frontend
```
cd student-management-frontend
npm install
npm start
```
