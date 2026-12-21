# Smart Task and Productivity Management System

## Project Overview
The Smart Task and Productivity Management System is a web application designed to help students and working professionals organize their daily activities, manage tasks, prioritize important work, track deadlines, and analyze their productivity. The application provides an interactive dashboard where users can create, update, delete, search, filter, and monitor their tasks effectively.

## Problem Statement
In today's fast-paced world, managing tasks and productivity can be challenging. Many individuals struggle to keep track of their responsibilities, leading to missed deadlines and decreased efficiency. This application aims to provide a solution by offering a user-friendly platform for task management.

## Objectives
- To create a responsive web application for task management.
- To implement secure user authentication and authorization.
- To provide features for task creation, updating, deletion, and tracking.
- To visualize productivity through charts and reports.

## Features
- User registration and login with JWT authentication.
- Interactive dashboard displaying task statistics.
- CRUD functionality for task management.
- Task categorization and prioritization.
- Search and filter capabilities for tasks.
- Calendar view for deadline management.
- In-app notifications for upcoming deadlines and task updates.
- Productivity reports with visualizations.

## Technologies Used
- **Frontend:** React.js, HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Visualization:** Recharts for productivity reports

## Application Architecture
The application follows a client-server architecture with a clear separation between the frontend and backend. The frontend is built using React.js, while the backend is powered by Node.js and Express.js, connecting to a MongoDB database.

## Folder Structure
```
smart-task-manager
├── client
│   ├── src
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   ├── hooks
│   │   ├── layouts
│   │   ├── pages
│   │   ├── services
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── services
│   ├── utils
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Database Design
The application uses MongoDB to store user, task, and notification data. The following collections are defined:
- **User Model:** Contains user information such as name, email, and password.
- **Task Model:** Stores task details including title, description, category, priority, status, and dates.
- **Notification Model:** Manages notifications related to tasks and deadlines.

## API Endpoints
- **Authentication:**
  - POST /api/auth/register
  - POST /api/auth/login
  - GET /api/auth/me
- **Tasks:**
  - GET /api/tasks
  - POST /api/tasks
  - GET /api/tasks/:id
  - PUT /api/tasks/:id
  - DELETE /api/tasks/:id
- **Dashboard:**
  - GET /api/dashboard/stats
- **Notifications:**
  - GET /api/notifications
  - PATCH /api/notifications/:id/read

## Installation Instructions
1. Clone the repository: `git clone <repository-url>`
2. Navigate to the client directory and install dependencies:
   ```
   cd client
   npm install
   ```
3. Navigate to the server directory and install dependencies:
   ```
   cd server
   npm install
   ```
4. Set up environment variables for the server (e.g., database connection string).
5. Start the server:
   ```
   cd server
   node server.js
   ```
6. Start the client:
   ```
   cd client
   npm start
   ```

## Usage
- Access the application in your web browser at `http://localhost:3000`.
- Register a new account or log in with existing credentials.
- Use the dashboard to manage tasks and track productivity.

## Screenshots
(Include screenshots of the application here)

## Testing Details
- Ensure all major workflows are tested, including user registration, login, task management, and API error handling.

## Known Limitations
- Currently, the application does not support offline functionality.
- Future enhancements may include mobile app development and additional integrations.

## Future Enhancements
- Implement offline capabilities.
- Add calendar integrations with external services.
- Enhance user interface with more customization options.

## Code Usage Documentation
(Provide details on how to contribute or use the code here)