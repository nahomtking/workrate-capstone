# WorkRate – Professional Reputation Platform

**Your professional reputation, beyond your CV.**

WorkRate is a professional reputation platform designed to improve trust and transparency in recruitment. It allows verified organizations to confirm employment relationships and submit structured evaluations of employees' workplace performance. Employees can view their evaluations, respond to feedback, and raise disputes when they believe an evaluation is inaccurate or unfair.

The platform aims to complement traditional CVs, portfolios, and professional networking platforms with structured, organization-verified employment information.

---

## Project Links

| Resource | Link |
|---|---|
| GitHub Repository | https://github.com/nahomtking/workrate-capstone |
| Live Frontend | https://workrate-capstone.vercel.app |
| Live Backend API | https://workrate-api.onrender.com |

## Screenshots

### 1. Landing Page
![WorkRate Landing Page](docs/screenshots/01-landing-page.png)

### 2. User Registration
![WorkRate Registration](docs/screenshots/02-registration.png)

### 3. Login
![WorkRate Login](docs/screenshots/03-login.png)

### 4. Employee Dashboard
![Employee Dashboard](docs/screenshots/04-employee-dashboard.png)

### 5. Employer Dashboard
![Employer Dashboard](docs/screenshots/05-employer-dashboard.png)

### 6. Professional Evaluations
![Professional Evaluations](docs/screenshots/06-professional-evaluations.png)

### 7. Admin Panel
![Admin Panel](docs/screenshots/07-admin-panel.png)

### 8. Evaluation Section
![Evaluation Section](docs/screenshots/08-evaluation-section.png)

---

## Problem Statement

Traditional recruitment relies heavily on CVs, portfolios, interviews, and professional profiles. Although these tools are valuable, they do not always provide a structured way to confirm employment history or understand an individual's actual workplace performance.

At the same time, creating professional profiles and presenting skills or experience online has become easier. Employers therefore need reliable ways to distinguish between claimed experience and information confirmed by previous organizations.

WorkRate addresses this challenge by introducing a platform for employment verification and structured professional evaluations, with employee participation and dispute mechanisms.

## Project Objectives

- Provide a platform for employees and employers to manage professional information.
- Allow organizations to create and verify employment records.
- Enable verified organizations to submit structured employee evaluations.
- Give employees access to their evaluations and the ability to respond.
- Provide a dispute process for employees who challenge evaluation feedback.
- Introduce organization verification and role-based access control.
- Support controlled access to employee profiles and record access activity.

---

## Technology Stack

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
- JWT authentication
- bcryptjs password hashing
- class-validator and class-transformer
- Jest and Supertest

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- Neon – PostgreSQL database

---

## Main Features

### 1. Authentication and User Roles

- Employee and employer registration.
- Secure login using JWT authentication.
- Password hashing with bcryptjs.
- Role-based access control.
- Protected frontend routes and backend endpoints.
- Administrative access is restricted and cannot be obtained through public registration.

### 2. Employee Dashboard

Employees can:
- View and update their professional profile.
- Access their employee identification number.
- View employment history.
- View professional evaluations received from organizations.
- Submit responses to evaluations.
- Raise disputes regarding evaluations.
- View the status of their submitted disputes.
- Review existing profile-access grants and revoke them.

### 3. Employer Dashboard

Employers can:
- Manage organization information.
- Create employment records for employees.
- Verify pending employment records, subject to their organization role.
- Submit structured professional evaluations.
- View and manage employee evaluation disputes.
- Resolve disputes through the dispute-management workflow.

### 4. Employment Verification

WorkRate supports a structured employment verification process:

1. An authorized employer creates an employment record.
2. The record is initially marked as pending.
3. An authorized organization owner or HR manager reviews and verifies the record.
4. The verified employment relationship becomes part of the employee's professional history.

### 5. Professional Evaluations

Verified organizations can submit structured evaluations of employees.

The evaluation workflow includes:
- Structured workplace performance ratings.
- Written feedback.
- Organization information associated with an evaluation.
- Employee access to received evaluations.
- Employee responses to submitted feedback.
- Employee disputes when an evaluation is challenged.

### 6. Employee Responses and Dispute Management

WorkRate includes mechanisms for employee participation and accountability.

Employees can:
- Respond to professional evaluations.
- Submit disputes when they believe an evaluation is inaccurate or unfair.
- Track their submitted disputes.

Employers can:
- Review disputes associated with their organization.
- Resolve disputes through the available management workflow.

### 7. Organization Verification and Administration

The platform includes an administrative verification workflow.

Administrators can:
- View organizations awaiting verification.
- Approve organizations.
- Reject organizations.

Administrative access is separate from normal employee and employer registration.

### 8. Profile Access Management

The backend provides functionality for:
- Creating employee profile-access grants.
- Viewing an employee's existing grants.
- Revoking access grants.
- Recording profile-access activity.
- Protecting employer access to employee profile information.

The current employee dashboard supports viewing and revoking existing grants. The interface for employees to create new grants is planned for a future version.

---

## Privacy and Responsible Use

WorkRate is designed around controlled access and accountable professional feedback.

Key considerations include:
- Employee profiles are not intended to be publicly searchable.
- Profile visibility is restricted to verified employers and authorized access.
- Authentication and role-based authorization protect sensitive operations.
- Employees can respond to evaluations and challenge disputed feedback.
- Administrative organization verification helps establish organizational trust.

WorkRate is intended to support informed recruitment decisions, not to replace interviews, professional judgment, or other hiring processes. It does not provide automated hiring decisions or public employee rankings.

---

## Project Structure

```text
workrate-capstone/
│
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── employments/
│   │   ├── evaluations/
│   │   ├── evaluation-feedback/
│   │   ├── organizations/
│   │   ├── profile-access/
│   │   └── ...
│   ├── test/
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
├── SUBMISSION.md
└── README.md
```

---

## Local Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL database access

### 1. Clone the Repository

```bash
git clone https://github.com/nahomtking/workrate-capstone.git
cd workrate-capstone
```

### 2. Set Up the Backend

```bash
cd api
npm install
```

Create a `.env` file inside the `api` directory using `.env.example` as a reference.

Configure the required environment variables:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_jwt_secret"
PORT=3000
```

Generate the Prisma client and apply database migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

For a local development database where migrations need to be created, use the appropriate Prisma development migration workflow.

Start the backend:

```bash
npm run start:dev
```

The backend will be available at:

```text
http://localhost:3000
```

### 3. Set Up the Frontend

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

Vite will display the local frontend address in the terminal.

---

## Environment Variables

### Backend (`api/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `PORT` | Backend server port |

### Frontend (`client/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

Never commit actual environment files, database credentials, or production secrets to GitHub.

---

## Available Scripts

### Backend

Run these commands from the `api` directory.

| Command | Description |
|---|---|
| `npm run start:dev` | Start the development server |
| `npm run build` | Build the backend |
| `npm run start:prod` | Start the production build |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage |
| `npm run lint` | Run Oxlint |

### Frontend

Run these commands from the `client` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the frontend |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## Database

WorkRate uses PostgreSQL with Prisma ORM.

The database schema supports the main platform entities, including:

- Users
- Organizations
- Employee profiles
- Employment records
- Professional evaluations
- Evaluation responses and disputes
- Profile-access grants
- Profile-access activity logs

Prisma migrations are maintained in the `api/prisma/migrations` directory.

---

## Testing

WorkRate includes unit tests and end-to-end testing for important application workflows.

### Unit Testing

Unit tests cover selected backend logic and authentication-related functionality.

### End-to-End Testing

The E2E test verifies a key evaluation workflow:

1. An employer authenticates.
2. The employer submits an employee evaluation.
3. The employee accesses the evaluation.
4. The employee submits a response and dispute.
5. The employer reviews and resolves the dispute.
6. Authorization checks prevent an unrelated employee from accessing another employee's response or dispute workflow.

The E2E test uses a separate test database configuration. It requires `WORKRATE_TEST_DATABASE_URL` and `DATABASE_URL` to point to the same dedicated test database. **Never run the E2E test against the production database.**

Run the tests from the `api` directory:

```bash
npm test
npm run test:e2e
```

---

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

Live application:

- Frontend: https://workrate-capstone.vercel.app
- Backend: https://workrate-api.onrender.com

For deployment configuration and instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Future Improvements

Potential improvements for future versions include:

- Employee-facing interface for creating profile-access grants.
- More detailed employee profile-access history and activity views.
- Expanded automated test coverage.
- Additional usability and accessibility improvements.
- Further refinement of evaluation and dispute workflows.

---

## Sustainable Development Goals

WorkRate relates to several United Nations Sustainable Development Goals:

### SDG 8 – Decent Work and Economic Growth
Supports more transparent professional information and employment practices.

### SDG 9 – Industry, Innovation and Infrastructure
Uses technology to develop a structured platform for professional verification and evaluation.

### SDG 16 – Peace, Justice and Strong Institutions
Promotes accountability, transparency, and mechanisms for employees to respond to or dispute professional feedback.

---

## Project Status

**Capstone MVP implemented and deployed.**

The project includes employee and employer workflows, authentication, employment verification, structured professional evaluations, employee responses, dispute management, organization administration, and profile-access management.

The frontend and backend are deployed, and the repository includes setup and deployment documentation, screenshots, contribution history, and automated tests.

---

## Author

Developed as a capstone project.

**Repository:** https://github.com/nahomtking/workrate-capstone