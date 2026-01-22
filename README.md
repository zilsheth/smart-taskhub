# SmartTaskHub

SmartTaskHub is a full-stack task and project management application built with the MERN stack and JWT authentication.

## Features
- User authentication (JWT-based)
- Project management with ownership enforcement
- Task management with status workflow (todo / in-progress / done)
- Inline task editing
- Secure backend APIs with access control
- Session persistence across refresh

## Tech Stack
- Frontend: React, TypeScript, Axios
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Authentication: JWT, bcrypt

## Architecture Highlights
- Stateless JWT authentication
- Backend-protected routes
- User-based data isolation
- Clean separation of concerns (routes/controllers/services)

## Setup Instructions
1. Clone the repository
2. Create `.env` files for server and client
3. Run backend: `npm install && npm run dev`
4. Run frontend: `npm install && npm run dev`

## Environment Variables
- `MONGO_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`

## Future Improvements
- Drag-and-drop Kanban
- Role-based access
- Pagination and filtering
