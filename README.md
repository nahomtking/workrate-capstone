# WorkRate – Professional Reputation Platform

**Your professional reputation, beyond your CV.**

WorkRate is a professional reputation platform designed to help employees build and manage a record of their professional experience and workplace evaluations. It also provides organizations with tools to manage employment records and conduct structured employee evaluations.

The platform emphasizes employee control, verified employment relationships, privacy, and responsible access to professional information.

## Project Links

| Resource | Link |
|---|---|
| GitHub Repository | https://github.com/nahomtking/workrate-capstone |
| Live Frontend | https://workrate-capstone.vercel.app |
| Backend API | https://workrate-api.onrender.com |

## Application Screenshots

### 1. Landing Page
![WorkRate Landing Page](docs/screenshots/01-landing-page.png)

### 2. Registration Page
![WorkRate Registration](docs/screenshots/02-registration.png)

### 3. Login Page
![WorkRate Login](docs/screenshots/03-login.png)

### 4. Employee Dashboard
![WorkRate Employee Dashboard](docs/screenshots/04-employee-dashboard.png)

### 5. Employer Dashboard
![WorkRate Employer Dashboard](docs/screenshots/05-employer-dashboard.png)

## Problem Statement

Traditional CVs and resumes provide limited information about a person's professional experience. They often do not capture structured workplace feedback, verified employment history, or an employee's opportunity to respond to evaluations.

WorkRate aims to address this gap by providing a structured platform where employees can manage their professional profiles and organizations can document employment and performance evaluations.

## Main Objectives

- Help employees maintain professional profiles and employment records.
- Allow organizations to create and manage employment records.
- Support structured employee evaluations.
- Give employees the ability to respond to and dispute evaluations.
- Protect employee information through controlled profile access.
- Encourage more transparent and responsible professional reputation management.

## Technologies Used

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Axios
- Lucide React

### Backend
- NestJS 12
- TypeScript
- Prisma ORM 6
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- class-validator
- Jest

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- Neon PostgreSQL – Database hosting

## Current Features

### Authentication and Accounts
- Employee and employer registration.
- User login and authentication.
- Password hashing.
- JWT-based authentication.
- Protected dashboard routes.

### Employee Features
- Employee dashboard.
- Professional profile information.
- Profile editing.
- Employment history retrieval.

### Employer Features
- Employer dashboard.
- Organization profile management.
- Employment record creation.
- Employment record verification workflow.
- Organization verification status display.

### Professional Evaluations and Privacy
The backend includes foundations for:
- Structured employee evaluations.
- Evaluation ratings across professional categories.
- Employee responses to evaluations.
- Evaluation disputes and their resolution.
- Employee-controlled profile access grants.
- Profile access logs.

Some of these workflows still require complete frontend implementation and end-to-end verification.

## Project Structure

```text
workrate-capstone/
│
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── auth/
│   │   ├── employees/
│   │   ├── organizations/
│   │   ├── employments/
│   │   ├── evaluations/
│   │   ├── evaluation-feedback/
│   │   ├── profile-access/
│   │   ├── prisma/
│   │   └── main.ts
│   │
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── HomePage.tsx
│   │   └── App.tsx
│   │
│   ├── vercel.json
│   └── package.json
│
└── README.md
```

## Local Installation and Setup

### Prerequisites

Install the following:
- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/nahomtking/workrate-capstone.git
cd workrate-capstone
```

### 2. Set up the backend

```bash
cd api
npm install
```

Create an `.env` file inside the `api` directory:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_random_secret"
PORT=3000
```

Replace the example values with your own local configuration. Never commit your real `.env` file or secrets.

Generate the Prisma client and apply database migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

Start the backend development server:

```bash
npm run start:dev
```

The API runs at:

`http://localhost:3000`

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Vite will display the local frontend address in the terminal, usually:

`http://localhost:5173`

## Available Scripts

### Backend

| Command | Purpose |
|---|---|
| `npm run start:dev` | Start development server |
| `npm run build` | Build backend |
| `npm run start:prod` | Start production build |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run lint` | Run Oxlint |

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and build frontend |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Database Design

WorkRate uses PostgreSQL with Prisma ORM.

The database includes models for:

- Users
- Employee profiles
- Organizations
- Organization memberships
- Employment records
- Evaluations
- Evaluation ratings
- Evaluation responses
- Evaluation disputes
- Profile access grants
- Profile access logs

The database also uses enums to manage account roles, organization verification, employment verification, evaluation status, rating categories, and dispute status.

## Security and Privacy Considerations

WorkRate is designed around controlled access to professional information.

Security measures and design considerations include:

- Password hashing.
- JWT-based authentication.
- Protected API endpoints.
- Role-based authorization.
- Input validation.
- Employee-controlled profile access.
- Organization and employment verification states.
- Access logging.

Organization verification and the complete employee-controlled sharing workflow still require further implementation and testing.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

The backend uses `DATABASE_URL` and `JWT_SECRET` environment variables.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment configuration and instructions.

## Testing

The project includes testing infrastructure through Jest, NestJS testing utilities, and Supertest.

Automated test coverage is still being expanded. Additional unit tests and end-to-end tests will be added for important application workflows.

Builds and individual features should be verified as development continues.

## Future Improvements

Planned improvements include:

- Complete employee profile-sharing interface.
- Organization verification administration.
- Employer evaluation creation interface.
- Employee evaluation response and dispute interfaces.
- Evaluation history and access-log interfaces.
- Expanded automated unit and end-to-end testing.
- Improved application documentation and screenshots.

## UN Sustainable Development Goals

WorkRate is aligned with the following United Nations Sustainable Development Goals:

**SDG 8 – Decent Work and Economic Growth**

The platform aims to support more transparent professional development and responsible workplace evaluation practices.

**SDG 9 – Industry, Innovation and Infrastructure**

The project uses digital technology to develop a structured platform for professional records and workplace information.

**SDG 16 – Peace, Justice and Strong Institutions**

The platform emphasizes accountability, controlled access, employee responses, and dispute handling.

## Project Status

WorkRate is an actively developed capstone project. The application has a deployed frontend and backend, authentication, employee and employer dashboards, and foundational backend modules for professional evaluations and privacy controls.

Further feature development, testing, and documentation are ongoing.

---

**WorkRate – Your professional reputation, beyond your CV.**