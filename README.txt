Team Task Manager - Full Stack Assessment Project

Project Overview
Team Task Manager is a full-stack web application where users can create projects, assign tasks to team members, and track task progress. The application includes authentication, role-based access control, project management, task assignment, status tracking, and a dashboard summary.

Features
1. User signup and login using JWT authentication
2. Role-based access control with Admin and Member roles
3. Admin can create projects and assign members
4. Admin can create tasks and assign them to members
5. Members can view assigned tasks and update task status
6. Dashboard showing total tasks, pending tasks, in-progress tasks, completed tasks, and overdue tasks
7. REST API with MongoDB database relationships
8. Validations for required fields and task status
9. Fully deployable on Railway

Technology Stack
Frontend: React, Vite, CSS
Backend: Node.js, Express.js
Database: MongoDB Atlas
Authentication: JWT, bcryptjs
Deployment: Railway

Folder Structure
team-task-manager-assessment/
  client/        React frontend
  server/        Express backend
  README.txt     Project documentation
  package.json   Root project scripts
  .env.example   Environment variable sample

API Endpoints

Authentication
POST /api/auth/signup - Register a new user
POST /api/auth/login - Login user
GET /api/auth/me - Get logged-in user profile
GET /api/auth/users - Get all users

Projects
POST /api/projects - Create project (Admin only)
GET /api/projects - Get projects based on role
PUT /api/projects/:id/members - Update project members (Admin only)

Tasks
POST /api/tasks - Create task (Admin only)
GET /api/tasks - Get tasks based on role
PUT /api/tasks/:id/status - Update task status
GET /api/tasks/dashboard/summary - Dashboard task summary

Local Setup Instructions

1. Clone the repository:
git clone YOUR_GITHUB_REPOSITORY_LINK
cd team-task-manager-assessment

2. Install dependencies:
npm install
npm install --prefix client

3. Create a .env file in the root folder:
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
PORT=5000

4. Run the project in development mode:
npm run dev

5. Build frontend for production:
npm run build

6. Start production server:
npm start

Railway Deployment Steps

1. Push the project to GitHub.
2. Open Railway and create a new project.
3. Select Deploy from GitHub Repo.
4. Choose this project repository.
5. Add the following environment variables in Railway:
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000
6. Railway will run npm run build and npm start automatically.
7. Open the Railway generated URL and test the application.

Demo Credentials
Create one Admin account and one Member account using the Signup page.
Example:
Admin: admin@example.com / admin123
Member: member@example.com / member123

Demo Flow
1. Signup as Admin.
2. Signup as Member.
3. Login as Admin.
4. Create a project and add the member.
5. Create a task and assign it to the member.
6. Check dashboard counts.
7. Login as Member.
8. View assigned task and update status from Pending to In Progress or Completed.
9. Login as Admin again and verify the updated task status.

Submitted By
Name: Chaitanya B
Course: B.Tech CSE - Cyber Security
