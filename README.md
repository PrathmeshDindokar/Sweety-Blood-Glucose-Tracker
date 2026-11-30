# Sweety – Blood Glucose Tracker

Sweety is a full-stack web application that helps users record, manage, and monitor their blood glucose readings.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Add, view, update, and delete glucose readings
- User-specific reading access
- Daily glucose reports
- Current month-to-date reports
- Previous full month reports
- Highest, lowest, average, and total reading statistics
- Input validation and duplicate reading prevention
- Responsive React dashboard with glucose analytics

## Tech Stack

**Frontend**
- React.js
- Vite
- Axios
- React Router
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt

## Project Structure

```text
Sweety-Project/
├── client/
│   └── React frontend
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── schema.sql
│   └── server.js
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/PrathmeshDindokar/Sweety-Blood-Glucose-Tracker.git
cd Sweety-Project
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure your local PostgreSQL credentials and JWT secret.

### 3. Setup Database

Create a PostgreSQL database named:

```text
sweety_db
```

Execute the `server/schema.sql` file in the database.

### 4. Start Backend

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL provided by Vite.

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |

### Readings

| Method | Endpoint |
|---|---|
| POST | /api/readings |
| GET | /api/readings |
| PUT | /api/readings/:id |
| DELETE | /api/readings/:id |

### Reports

| Method | Endpoint |
|---|---|
| GET | /api/reports/daily |
| GET | /api/reports/monthly |
| GET | /api/reports/previous-month |

## Validation Rules

- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Only four predefined time slots are allowed per day.
- Duplicate readings for the same user, date, and time slot are not allowed.
- Future dates are not allowed.
- Users can only access their own readings.

## Security

- Passwords are hashed using bcrypt.
- Protected routes use JWT authentication.
- Environment variables are excluded from Git tracking.

## Author

Developed as a Junior Full Stack Developer assignment.

## Demo Login Credentials

Email: demo@sweety.com

Password: Demo@123

## Notes

### Assumptions
- Each user can manage only their own blood glucose readings.
- A user can add one reading per time slot per day.
- A maximum of four readings is allowed per day.
- Monthly reports show month-to-date data, while the previous monthly report covers the complete previous month.

### Future Improvements
- Add pagination to the readings API.
- Improve automated frontend and backend test coverage.
- Add Docker support for easier setup and deployment.
- Improve reporting with additional filters and visualizations.
-