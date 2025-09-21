# Backend Setup for TravelSome

This document explains how to set up the backend API server for TravelSome to store preferences and trip data in a database instead of localStorage.

## Quick Start

### 1. Install Backend Dependencies

```bash
# Copy the backend package.json
cp backend-package.json package-backend.json

# Install dependencies
npm install express cors nodemon

# Or install directly
npm install express@^4.18.2 cors@^2.8.5 nodemon@^3.0.1
```

### 2. Start the Backend Server

```bash
# Start the backend server
node backend-server.js

# Or for development with auto-restart
npx nodemon backend-server.js
```

The server will start on `http://localhost:3001` by default.

### 3. Update Frontend Environment

Create a `.env` file in the root directory:

```bash
REACT_APP_API_URL=http://localhost:3001/api
```

### 4. Start the Frontend

```bash
npm start
```

## API Endpoints

### User Preferences

- `POST /api/preferences` - Save user preferences
- `GET /api/preferences/:userId` - Get user preferences
- `PUT /api/preferences/:userId` - Update user preferences
- `DELETE /api/preferences/:userId` - Delete user preferences

### Trip Plans

- `POST /api/trips` - Save trip plan
- `GET /api/trips/:id` - Get trip plan by ID
- `GET /api/trips/user/:userId` - Get all trips for a user
- `PUT /api/trips/:id` - Update trip plan
- `DELETE /api/trips/:id` - Delete trip plan

### Health Check

- `GET /api/health` - Check server status

## Features

### ✅ What's Implemented

1. **Backend API Server** - Express.js server with RESTful endpoints
2. **Database Integration** - In-memory storage (can be replaced with real database)
3. **Error Handling** - Comprehensive error handling and fallbacks
4. **Offline Support** - Falls back to localStorage if backend is unavailable
5. **Type Safety** - Full TypeScript support with proper interfaces
6. **CORS Support** - Cross-origin requests enabled for development

### 🔄 Migration from localStorage

The system automatically:
- Tries to save to backend first
- Falls back to localStorage if backend is unavailable
- Loads from backend first, falls back to localStorage
- Maintains backward compatibility

## Database Schema

The backend uses the same schema as defined in `src/database/schema.sql`:

```sql
CREATE TABLE user_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT UNIQUE NOT NULL,
    dietary_restrictions TEXT,
    accommodation_preference TEXT,
    room_features TEXT,
    desired_amenities TEXT,
    mobility_needs TEXT,
    activity_level TEXT,
    children_details TEXT,
    preferred_activities TEXT,
    avoided_activities TEXT,
    proximity_requirements TEXT,
    transport_needs TEXT,
    natural_language_preferences TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Production Deployment

For production, you'll want to:

1. **Replace in-memory storage** with a real database (PostgreSQL, MySQL, etc.)
2. **Add authentication** and user management
3. **Add data validation** and sanitization
4. **Add rate limiting** and security measures
5. **Add logging** and monitoring
6. **Use environment variables** for configuration

## Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Ensure all dependencies are installed
- Check console for error messages

### Frontend can't connect to backend
- Verify backend is running on correct port
- Check CORS settings
- Verify API_BASE_URL in environment variables

### Data not saving
- Check browser console for API errors
- Verify backend is receiving requests
- Check network tab for failed requests

## Development Notes

- The backend server uses in-memory storage for development
- Data is lost when the server restarts
- For persistent storage, integrate with a real database
- The frontend gracefully handles backend unavailability
