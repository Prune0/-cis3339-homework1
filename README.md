# CIS 3339 Homework 1 — Student Management System

## Project Overview

This project is a full-stack Student Management System developed for CIS 3339 Homework 1. It uses Vue 3 for the frontend, Express for the backend, and MongoDB for persistent data storage.

The application supports student management, course management, and student enrollment in courses.

The original homework instructions are preserved in [ASSIGNMENT.md](ASSIGNMENT.md).

## Technologies Used

- Vue 3 with the Composition API
- Vue Router for navigation
- Pinia for shared frontend state
- Node.js and Express 5
- MongoDB Community Edition
- Mongoose for database models and validation
- Vite for frontend development and production builds

## Features

### Student Management
- Add students with a name, student ID, phone number, and ZIP code
- Search for existing students
- Display student information
- Delete students
- Prevent duplicate student IDs

### Course Management
- Add courses with a course ID and course name
- Display all courses
- Delete courses
- Prevent duplicate course IDs

### Enrollment Management
- Enroll an existing student in an existing course
- Prevent duplicate enrollments
- Display student enrollments
- View the roster of students enrolled in a course
- Remove enrollments
- Automatically delete associated enrollments when a student or course is deleted

## Prerequisites

Install the following software before running the project:

- Node.js and npm
- MongoDB Community Edition

MongoDB must be running locally before starting the backend.

No MongoDB Atlas account, cloud database, authentication credentials, or manual database setup is required.

## Environment Configuration

The repository includes `backend/.env` with the following configuration:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

The MongoDB connection uses the local MongoDB Community Edition service.

The application uses the `cis3339_homework1` database. MongoDB automatically creates the database when data is first stored, and Mongoose initializes the necessary models and indexes.

## Installation Instructions

Clone the repository:

```bash
git clone https://github.com/Prune0/-cis3339-homework1.git
cd -cis3339-homework1
```

Install the backend dependencies:

```bash
cd backend
npm install
```

Return to the project directory and install the frontend dependencies:

```bash
cd ../frontend-vue
npm install
```

## Start MongoDB

Ensure MongoDB Community Edition is installed and its local service is running.

On Windows, MongoDB can be started through the Windows Services application if it was installed as a service.

The application expects MongoDB to accept connections at:

```text
mongodb://127.0.0.1:27017
```

No database creation, seeding, migration, or import command is needed.

## Build the Production Frontend

From the `frontend-vue` directory, run:

```bash
npm run build
```

This generates the production files in `frontend-vue/dist`.

The Express backend serves these generated files.

## Start the Production Application

From the `frontend-vue` directory, navigate to the backend:

```bash
cd ../backend
node server.js
```

Expected terminal output:

```text
Connected to MongoDB successfully
Server is running on http://localhost:3000
```

Open the application in a browser:

**http://localhost:3000**

The main application views are available at:

- http://localhost:3000/students
- http://localhost:3000/courses
- http://localhost:3000/enrollments

## Development Mode

To run the frontend development server, open a terminal in `frontend-vue` and run:

```bash
npm run dev
```

Run the Express backend separately from the `backend` directory:

```bash
node server.js
```

The Vue development server normally uses `http://localhost:5173`, while the backend uses `http://localhost:3000`.

## API Endpoints

The Express backend provides the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | Retrieve students |
| POST | `/api/find-student` | Search for a student |
| POST | `/api/add-student` | Create a student |
| POST | `/api/delete-student` | Delete a student |
| GET | `/api/courses` | Retrieve courses |
| POST | `/api/courses` | Create a course |
| DELETE | `/api/courses/:courseId` | Delete a course |
| GET | `/api/enrollments` | Retrieve enrollments |
| POST | `/api/enrollments` | Create an enrollment |
| DELETE | `/api/enrollments/:id` | Remove an enrollment |
| GET | `/api/courses/:courseId/roster` | Retrieve a course roster |

## Database and Data Integrity

The application uses three MongoDB models:

- **Student:** Stores student information
- **Course:** Stores course information
- **Enrollment:** Links existing students and courses

The application enforces unique student IDs, unique course IDs, and unique student-course enrollment combinations.

Deleting a student or course also deletes associated enrollment records.

All application data is stored in MongoDB rather than local JSON files.

## Testing

The application can be tested through its Vue interface.

Recommended tests include:

1. Add students and search for them.
2. Attempt to add duplicate student IDs.
3. Add, list, and delete courses.
4. Attempt to add duplicate course IDs.
5. Enroll students in courses.
6. Attempt duplicate enrollments.
7. View course rosters.
8. Delete a student or course and verify that related enrollments are removed.
9. Restart the backend and confirm saved data remains in MongoDB.
10. Refresh each Vue page while running the production server.

## Repository Structure

```text
backend/
  models/
    Student.js
    Course.js
    Enrollment.js
  .env
  package.json
  server.js

frontend-vue/
  src/
    router/
    stores/
      management.js
    views/
      StudentsView.vue
      CoursesView.vue
      EnrollmentsView.vue
  package.json
  vite.config.js

ASSIGNMENT.md
README.md
.gitignore
```

## Notes

- MongoDB Community Edition must be running before starting the backend.
- The real `.env` file is included because it is required by the assignment.
- `node_modules` and the generated `dist` directory are not committed.
- Production assets are generated by running `npm run build`.
- The backend serves both the REST API and Vue production application on port 3000.