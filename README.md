# Real-Time Analytics Dashboard

## Project Overview
A microservices-based Real-Time Analytics Dashboard built using React, FastAPI, Spring Boot, Node.js, PostgreSQL, and MongoDB.

## Architecture

Frontend (React + Vite)
        |
        v
API Gateway (FastAPI + JWT)
        |
   -----------------
   |               |
   v               v
Spring Boot    Node.js
(PostgreSQL)   (MongoDB)

## Technology Stack

### Frontend
- React 19
- Vite
- React Router DOM

### API Gateway
- FastAPI
- JWT Authentication
- HTTPX
- CORS Middleware

### Analytics Service
- Spring Boot
- Spring Security
- Spring Data JPA
- PostgreSQL
- OpenAPI / Swagger

### Logging Service
- Node.js
- Express.js
- MongoDB
- Mongoose

## Features
- User Registration and Login
- JWT-Based Authentication
- Real-Time Metrics Dashboard
- Alert Management
- Event Log Management
- System Log Monitoring
- Search Functionality
- API Gateway Routing
- PostgreSQL and MongoDB Integration

## Module Description

### Frontend
Provides dashboard UI and communicates with the API Gateway.

### FastAPI Gateway
Acts as a single entry point.
- Authentication
- JWT Generation and Validation
- Request Routing
- Health Monitoring

### Spring Boot Service
Responsible for:
- User Management
- Metrics Summary
- Alert Management
- PostgreSQL Persistence

### Node.js Service
Responsible for:
- Event Logs
- System Logs
- Search Operations
- MongoDB Persistence

## Database Design

### PostgreSQL
- User
- Alert
- MetricsSummary

### MongoDB
- Event Logs Collection
- System Logs Collection

## Security
- JWT Authentication
- Role-Based User Access
- Protected APIs
- Gateway Validation

## API Flow
1. User logs in through API Gateway.
2. Gateway generates JWT token.
3. Token is attached to requests.
4. Gateway validates token.
5. Request is routed to Spring Boot or Node.js service.
6. Response is returned to frontend.

## Running the Project

### Frontend
```bash
npm install
npm run dev
```

### FastAPI Gateway
```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

### Spring Boot
```bash
mvn clean install
mvn spring-boot:run
```

### Node.js
```bash
npm install
npm start
```

## Future Enhancements
- Docker Deployment
- Kubernetes Scaling
- Real-Time WebSocket Streaming
- Grafana Integration
- Advanced Analytics and AI Predictions

## Learning Outcomes
- Microservices Architecture
- API Gateway Design
- JWT Authentication
- Polyglot Persistence
- REST API Development
- Full Stack Integration
