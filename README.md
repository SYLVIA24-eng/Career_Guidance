# Career Guidance Platform - React.js + Express.js + MySQL

A complete clone of the Laravel Career Guidance Platform built with React.js frontend, Express.js backend, and MySQL database.

## Features

- **Multi-role Authentication**: Admin, Institute, and Student roles
- **Course Management**: Institutes can create and manage courses
- **Application System**: Students can apply to courses with business rules
- **Admin Dashboard**: Complete system oversight and management
- **Responsive Design**: Bootstrap-based UI that works on all devices

## Project Structure

```
react/
├── backend/           # Express.js API server
│   ├── config/        # Database configuration
│   ├── controllers/   # Route controllers
│   ├── middleware/    # Authentication & validation
│   ├── models/        # Database models
│   ├── routes/        # API routes
│   ├── migrations/    # Database migrations
│   └── seeders/       # Sample data
└── frontend/          # React.js application
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── contexts/    # React contexts
    │   ├── services/    # API services
    │   └── types/       # TypeScript types
    └── public/
```

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd react/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create MySQL database:
```sql
CREATE DATABASE career_guidance_react;
```

4. Update database credentials in `.env` file:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=career_guidance_react
DB_USER=root
DB_PASSWORD=your_password
```

5. Run migrations:
```bash
npm run migrate
```

6. Seed database with sample data:
```bash
npm run seed
```

7. Start the server:
```bash
npm run dev
```

The API server will run on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd react/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The React app will run on http://localhost:3000

## Default Login Credentials

After seeding the database, you can use these accounts:

- **Admin**: admin@careerpath.ls / password
- **Institute**: info@limkokwing.ac.ls / password  
- **Student**: student1@example.com / password

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Institutes
- `GET /api/institutes` - Get all approved institutes
- `POST /api/institutes` - Create institute profile
- `PUT /api/institutes/:id` - Update institute
- `PATCH /api/institutes/:id/approve` - Approve institute (admin)

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (institute)
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Applications
- `GET /api/applications/my` - Get user's applications
- `POST /api/applications` - Submit application
- `PATCH /api/applications/:id/status` - Update application status

## Business Rules

The system implements the same business rules as the Laravel version:

1. **No Duplicate Applications**: Students cannot apply to the same course twice
2. **Institute Limit**: Maximum 2 applications per institute per student
3. **Single Admission**: Students cannot be admitted to multiple institutes
4. **Qualification Check**: Students must meet course requirements to apply

## Technologies Used

### Backend
- Express.js - Web framework
- MySQL2 - Database driver
- JWT - Authentication
- bcryptjs - Password hashing
- express-validator - Input validation
- multer - File uploads
- helmet - Security headers
- cors - Cross-origin requests

### Frontend
- React.js with TypeScript
- React Router - Navigation
- React Bootstrap - UI components
- Axios - HTTP client
- React Hook Form - Form handling

## Development

### Backend Development
```bash
cd react/backend
npm run dev  # Starts with nodemon for auto-reload
```

### Frontend Development
```bash
cd react/frontend
npm start    # Starts with hot reload
```

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Update database credentials for production
3. Run: `npm start`

### Frontend
1. Build the app: `npm run build`
2. Serve the `build` folder with a web server

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet security headers
- SQL injection prevention

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.