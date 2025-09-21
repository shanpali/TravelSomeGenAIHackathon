// Mock backend server for TravelSome
// This is a simple Express server for development purposes
// In production, this would be replaced with a proper backend

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for development
// In production, this would be replaced with a real database
let userPreferences = new Map();
let tripPlans = new Map();
let nextId = 1;

// Helper function to convert API response to database format
function convertPreferencesToDb(preferences) {
  return {
    id: nextId++,
    userId: preferences.userId,
    dietaryRestrictions: JSON.stringify(preferences.dietaryRestrictions || []),
    accommodationPreference: preferences.accommodationPreference || null,
    roomFeatures: JSON.stringify(preferences.roomFeatures || []),
    desiredAmenities: JSON.stringify(preferences.desiredAmenities || []),
    mobilityNeeds: preferences.mobilityNeeds || null,
    activityLevel: preferences.activityLevel || null,
    childrenDetails: preferences.childrenDetails || null,
    preferredActivities: JSON.stringify(preferences.preferredActivities || []),
    avoidedActivities: JSON.stringify(preferences.avoidedActivities || []),
    proximityRequirements: JSON.stringify(preferences.proximityRequirements || []),
    transportNeeds: preferences.transportNeeds || null,
    naturalLanguagePreferences: preferences.naturalLanguagePreferences || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// Helper function to convert database format to API response
function convertPreferencesFromDb(dbPrefs) {
  return {
    id: dbPrefs.id,
    userId: dbPrefs.userId,
    dietaryRestrictions: dbPrefs.dietaryRestrictions ? JSON.parse(dbPrefs.dietaryRestrictions) : [],
    accommodationPreference: dbPrefs.accommodationPreference,
    roomFeatures: dbPrefs.roomFeatures ? JSON.parse(dbPrefs.roomFeatures) : [],
    desiredAmenities: dbPrefs.desiredAmenities ? JSON.parse(dbPrefs.desiredAmenities) : [],
    mobilityNeeds: dbPrefs.mobilityNeeds,
    activityLevel: dbPrefs.activityLevel,
    childrenDetails: dbPrefs.childrenDetails,
    preferredActivities: dbPrefs.preferredActivities ? JSON.parse(dbPrefs.preferredActivities) : [],
    avoidedActivities: dbPrefs.avoidedActivities ? JSON.parse(dbPrefs.avoidedActivities) : [],
    proximityRequirements: dbPrefs.proximityRequirements ? JSON.parse(dbPrefs.proximityRequirements) : [],
    transportNeeds: dbPrefs.transportNeeds,
    naturalLanguagePreferences: dbPrefs.naturalLanguagePreferences,
    createdAt: dbPrefs.createdAt,
    updatedAt: dbPrefs.updatedAt
  };
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString()
    }
  });
});

// User Preferences endpoints
app.post('/api/preferences', (req, res) => {
  try {
    const { userId, ...preferences } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Check if preferences already exist for this user
    const existing = userPreferences.get(userId);
    
    if (existing) {
      // Update existing preferences
      const updated = {
        ...existing,
        ...preferences,
        updatedAt: new Date().toISOString()
      };
      userPreferences.set(userId, updated);
      
      res.json({
        success: true,
        data: convertPreferencesFromDb(updated)
      });
    } else {
      // Create new preferences
      const newPrefs = convertPreferencesToDb({ userId, ...preferences });
      userPreferences.set(userId, newPrefs);
      
      res.json({
        success: true,
        data: convertPreferencesFromDb(newPrefs)
      });
    }
  } catch (error) {
    console.error('Error saving preferences:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save preferences'
    });
  }
});

app.get('/api/preferences/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const preferences = userPreferences.get(userId);
    
    if (!preferences) {
      return res.status(404).json({
        success: false,
        error: 'Preferences not found'
      });
    }
    
    res.json({
      success: true,
      data: convertPreferencesFromDb(preferences)
    });
  } catch (error) {
    console.error('Error getting preferences:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get preferences'
    });
  }
});

app.put('/api/preferences/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;
    
    const existing = userPreferences.get(userId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Preferences not found'
      });
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    userPreferences.set(userId, updated);
    
    res.json({
      success: true,
      data: convertPreferencesFromDb(updated)
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update preferences'
    });
  }
});

app.delete('/api/preferences/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userPreferences.has(userId)) {
      return res.status(404).json({
        success: false,
        error: 'Preferences not found'
      });
    }
    
    userPreferences.delete(userId);
    
    res.json({
      success: true,
      data: { message: 'Preferences deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting preferences:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete preferences'
    });
  }
});

// Trip Plans endpoints (basic implementation)
app.post('/api/trips', (req, res) => {
  try {
    const tripData = req.body;
    const id = `trip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    tripPlans.set(id, {
      id,
      ...tripData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    res.json({
      success: true,
      data: { id }
    });
  } catch (error) {
    console.error('Error saving trip:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save trip'
    });
  }
});

app.get('/api/trips/:id', (req, res) => {
  try {
    const { id } = req.params;
    const trip = tripPlans.get(id);
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found'
      });
    }
    
    res.json({
      success: true,
      data: trip
    });
  } catch (error) {
    console.error('Error getting trip:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get trip'
    });
  }
});

app.get('/api/trips/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userTrips = Array.from(tripPlans.values())
      .filter(trip => trip.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({
      success: true,
      data: userTrips
    });
  } catch (error) {
    console.error('Error getting user trips:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user trips'
    });
  }
});

app.put('/api/trips/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const existing = tripPlans.get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found'
      });
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    tripPlans.set(id, updated);
    
    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    console.error('Error updating trip:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update trip'
    });
  }
});

app.delete('/api/trips/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!tripPlans.has(id)) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found'
      });
    }
    
    tripPlans.delete(id);
    
    res.json({
      success: true,
      data: { message: 'Trip deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting trip:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete trip'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
