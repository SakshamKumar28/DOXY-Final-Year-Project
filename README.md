# DOXY - Telemedicine Platform 
DOXY is a web-based telemedicine platform developed using Next.js and TypeScript to make healthcare more accessible and convenient. It enables patients to connect with healthcare professionals, book appointments, and attend online consultations through real-time video calling powered by WebRTC. The platform incorporates secure authentication and real-time communication to provide a seamless healthcare experience. Its primary objective is to reduce geographical barriers, travel expenses, and waiting time, particularly for people in rural and underserved communities.

## Features
- User-friendly interface for patients and doctors.
- Secure authentication and authorization for both patients and doctors (JWT-based with httpOnly cookies).
- Real-time video calling for online consultations.
- Appointment scheduling and management.
- Prescription management and history tracking.

## Technologies Used
- **Next.js**: A React framework for building server-side rendered applications.
- **TypeScript**: A statically typed superset of JavaScript for improved code quality and maintainability.
- **WebRTC**: A technology for real-time communication, enabling video calls directly in the browser.
- **Tailwind CSS**: A utility-first CSS framework for rapid UI development.
- **MongoDB + Mongoose**: NoSQL database with an ODM for data modelling.
- **bcryptjs**: Password hashing for secure credential storage.
- **jsonwebtoken (JWT)**: Token-based authentication with access and refresh tokens.

## Folder Structure
```
DOXY/
├── app/
│   └── api/
│       └── (auth)/
│           ├── doctor/
│           │   ├── login/route.ts       # Doctor login endpoint
│           │   └── register/route.ts    # Doctor registration endpoint
│           ├── patient/
│           │   ├── login/route.ts       # Patient login endpoint
│           │   └── register/route.ts    # Patient registration endpoint
│           └── logout/route.ts          # Shared logout endpoint
├── features/
│   ├── doctor/
│   │   ├── doctor.types.ts              # Doctor TypeScript interface
│   │   ├── doctor.model.ts              # Mongoose schema & model
│   │   ├── doctor.repository.ts         # Database access layer
│   │   └── doctor.service.ts            # Business logic (register, login)
│   └── patient/
│       ├── patient.types.ts             # Patient TypeScript interface
│       ├── patient.model.ts             # Mongoose schema & model
│       ├── patient.repository.ts        # Database access layer
│       └── patient.service.ts           # Business logic (register, login)
├── lib/
│   ├── config.ts                        # Environment variables & config
│   └── db.ts                            # MongoDB connection helper
├── public/                              # Static assets (images, fonts, etc.)
├── documentations/                      # Documentation files
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/api/doctor/register` | Register a new doctor | `{ fullName, email, password, speciality, phoneNumber, experience }` |
| POST | `/api/doctor/login` | Login as a doctor | `{ email, password }` |
| POST | `/api/patient/register` | Register a new patient | `{ fullName, age, phoneNumber, email, password }` |
| POST | `/api/patient/login` | Login as a patient | `{ email, password }` |
| POST | `/api/logout` | Logout (clears cookies) | — |

### Response Format
All endpoints return JSON in this format:
```json
{
  "success": true,
  "message": "Description of the result.",
  "doctor": { ... }
}
```

### Authentication Flow
1. On **register** or **login**, the server returns the user data and sets `accessToken` (15 min) and `refreshToken` (7 days) as **httpOnly cookies**.
2. On **logout**, both cookies are cleared.

## Environment Variables
Create a `.env` file in the project root:
```
MONGO_URI=mongodb://localhost:27017/doxy
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
```

## Getting Started
To get started with DOXY, follow these steps:
1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```bash
   cd DOXY
   ```
3. Install dependencies:
   ```bash
   npm install
   ```  
4. Set up your `.env` file with your MongoDB URI and JWT secrets.
5. Start the development server:
   ```bash
   npm run dev
   ```

## Contributers
1. [Saksham Kumar](https://github.com/SakshamKumar28)
2. [Mahima Sharma](https://github.com/mahimacs23)
3. [Divyansh Mishra](https://github.com/DivyanshMishra-2315000780⁠)
4. [Ayushman Yadav](https://github.com/AyushmanYadav-2315000586)
5. [Yash Raj Srivastava](https://github.com/YashRajCs23)
