# Campus Hiring Evaluation - Full Stack Submission

This repository contains the complete submission for the Full Stack Engineering assessment. It is broken down into modular components reflecting modern, production-grade architecture.

## Repository Structure

- `notification_app_fe`: The React-based frontend application built with Vite and Material UI. It consumes the API to display notifications and the priority inbox.
- `notification_app_be`: The Express.js backend API server. It exposes endpoints that fetch, process, and sort priority notifications.
- `logging_middleware`: A reusable Node.js package that provides a standardized `Log()` function utilized by both the frontend and backend to send telemetry to the evaluation server.
- `notification_system_design.md`: Comprehensive system architecture documentation addressing database scaling, slow query optimization, real-time mechanisms, and asynchronous message queue processing.

## Prerequisites
- Node.js (v18 or higher recommended)
- npm

## Running the Application

### 1. Start the Backend API Server
The backend runs on port 5000.

```bash
cd notification_app_be
npm install
npm start
```

### 2. Start the Frontend Application
The frontend is strictly configured to run on port 3000.

```bash
cd notification_app_fe
npm install
npm run dev
```

## Testing the APIs

As per the requirements, you can test the backend API locally to capture output screenshots (including request body, response, and response time) using tools like Postman or Insomnia:

- **Endpoint**: `GET http://localhost:5000/api/priority-notifications`
- **Description**: Returns the top 10 priority notifications dynamically sorted by weight and recency.
