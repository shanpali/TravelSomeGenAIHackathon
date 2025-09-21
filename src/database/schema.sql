-- User preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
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

-- Trip plans table
CREATE TABLE IF NOT EXISTS trip_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    destination TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    budget REAL,
    interests TEXT,
    itinerary_data TEXT, -- JSON string
    weather_data TEXT, -- JSON string
    safety_data TEXT, -- JSON string
    social_content TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User sessions table for caching
CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    session_data TEXT, -- JSON string
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Weather cache table
CREATE TABLE IF NOT EXISTS weather_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location TEXT NOT NULL,
    date DATE NOT NULL,
    weather_data TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Safety data cache table
CREATE TABLE IF NOT EXISTS safety_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination TEXT NOT NULL,
    safety_data TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
