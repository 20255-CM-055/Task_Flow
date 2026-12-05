# TaskFlow – Full Stack Task Management Application

TaskFlow is a full-stack task management application built using React.js, Node.js, Express.js, and MongoDB. It allows users to register, authenticate, and efficiently manage their tasks through a simple and responsive interface.

## 🚀 Live Demo

- **Frontend:** https://task-flow-vudx.vercel.app/
- **Backend:** https://task-flow-psi-ten.vercel.app/

## ✨ Features

- User registration and login
- Email OTP verification
- Forgot password and password reset
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- Create, view, update, and delete tasks
- Task status management
- Task priority management
- Due date management
- User-specific task listing
- Responsive user interface
- Loading and error handling

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, CSS |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Email Service | Nodemailer |
| Deployment | Vercel |

## 🏗️ Application Architecture

The application follows a client-server architecture.

```text
             User
              |
              v
       React Frontend
              |
           Axios
              |
              v
       Express REST APIs
              |
       Authentication
         Middleware
              |
              v
        Mongoose ODM
              |
              v
         MongoDB Atlas
```

## 📁 Project Structure

```text
Task_Managment_Appli/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   └── package.json
│
└── README.md
```

## 🔐 Authentication

TaskFlow uses JWT-based authentication.

1. Users register using their details.
2. Email OTP verification confirms their email address.
3. Passwords are hashed using bcryptjs before storage.
4. During login, the entered password is compared with the stored hash.
5. After successful authentication, the backend generates a JWT.
6. The frontend stores the authentication information and sends the JWT in the Authorization header for protected API requests.

## 📋 Task Management

Each task contains:

- Title
- Description
- Assigned user
- Status: Todo, In Progress, Completed
- Priority: Low, Medium, High
- Due date
- Created date

## 🔌 REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Protected endpoints require a valid JWT.

## ⚙️ Local Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/20255-CM-055/Task_Flow.git
cd Task_Flow
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
```

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## ☁️ Deployment

TaskFlow is deployed using Vercel.

- Frontend: Vercel project with the `frontend` root directory.
- Backend: Vercel project with the `backend` root directory.
- Database: MongoDB Atlas.

Environment variables are configured through Vercel project settings.

## 🔒 Security Notes

- Environment variables and credentials are excluded from Git.
- Passwords are stored as hashes.
- Protected routes validate JWTs.
- User authentication is handled by backend middleware.
- Never commit `.env` files or expose database credentials.

## 👩‍💻 Author

Developed as a full-stack application demonstrating frontend development, REST API design, database integration, authentication, and cloud deployment.s