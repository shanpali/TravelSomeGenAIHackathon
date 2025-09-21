// Backend API database operations
import { apiService, UserPreferencesRequest, UserPreferencesResponse } from '../services/apiService';
import { UserPreferences, TripPlan } from '../services/storageService';

// Helper function to convert API response to UserPreferences format
const convertApiResponseToUserPreferences = (apiResponse: UserPreferencesResponse): UserPreferences => {
  return {
    id: apiResponse.id.toString(),
    userId: apiResponse.userId,
    dietaryRestrictions: Array.isArray(apiResponse.dietaryRestrictions) ? apiResponse.dietaryRestrictions : [],
    accommodationPreference: apiResponse.accommodationPreference,
    roomFeatures: Array.isArray(apiResponse.roomFeatures) ? apiResponse.roomFeatures : [],
    desiredAmenities: Array.isArray(apiResponse.desiredAmenities) ? apiResponse.desiredAmenities : [],
    mobilityNeeds: apiResponse.mobilityNeeds,
    activityLevel: apiResponse.activityLevel,
    childrenDetails: apiResponse.childrenDetails,
    preferredActivities: Array.isArray(apiResponse.preferredActivities) ? apiResponse.preferredActivities : [],
    avoidedActivities: Array.isArray(apiResponse.avoidedActivities) ? apiResponse.avoidedActivities : [],
    proximityRequirements: Array.isArray(apiResponse.proximityRequirements) ? apiResponse.proximityRequirements : [],
    transportNeeds: apiResponse.transportNeeds,
    naturalLanguagePreferences: apiResponse.naturalLanguagePreferences,
    createdAt: apiResponse.createdAt,
    updatedAt: apiResponse.updatedAt
  };
};

// User preferences operations
export const userPreferences = {
  save: async (userId: string, preferences: Partial<UserPreferences>): Promise<void> => {
    try {
      const response = await apiService.saveUserPreferences(userId, preferences);
      if (!response.success) {
        throw new Error(response.error || 'Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving preferences to backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      storageService.saveUserPreferences(userId, preferences);
      throw error;
    }
  },

  get: async (userId: string): Promise<UserPreferences | null> => {
    try {
      const response = await apiService.getUserPreferences(userId);
      if (!response.success) {
        if (response.error?.includes('not found')) {
          return null;
        }
        throw new Error(response.error || 'Failed to get preferences');
      }
      return convertApiResponseToUserPreferences(response.data!);
    } catch (error) {
      console.error('Error getting preferences from backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      return storageService.getUserPreferences(userId);
    }
  },

  update: async (userId: string, preferences: Partial<UserPreferences>): Promise<void> => {
    try {
      const response = await apiService.updateUserPreferences(userId, preferences);
      if (!response.success) {
        throw new Error(response.error || 'Failed to update preferences');
      }
    } catch (error) {
      console.error('Error updating preferences in backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      storageService.saveUserPreferences(userId, preferences);
      throw error;
    }
  },

  delete: async (userId: string): Promise<void> => {
    try {
      const response = await apiService.deleteUserPreferences(userId);
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete preferences');
      }
    } catch (error) {
      console.error('Error deleting preferences from backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      storageService.saveUserPreferences(userId, {});
      throw error;
    }
  }
};

// Trip plans operations
export const tripPlans = {
  save: async (userId: string, tripData: any): Promise<{ lastInsertRowid: string }> => {
    try {
      const tripPlanData = {
        userId,
        destination: tripData.destination,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        budget: tripData.budget,
        interests: tripData.interests,
        itinerary: tripData.itinerary,
        weather: tripData.weather,
        safety: tripData.safety
      };
      
      const response = await apiService.saveTripPlan(tripPlanData);
      if (!response.success) {
        throw new Error(response.error || 'Failed to save trip plan');
      }
      
      return { lastInsertRowid: response.data!.id };
    } catch (error) {
      console.error('Error saving trip plan to backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      const id = storageService.saveTripPlan(tripData);
      return { lastInsertRowid: id };
    }
  },

  getByUser: async (userId: string): Promise<TripPlan[]> => {
    try {
      const response = await apiService.getTripPlansByUser(userId);
      if (!response.success) {
        throw new Error(response.error || 'Failed to get trip plans');
      }
      return response.data || [];
    } catch (error) {
      console.error('Error getting trip plans from backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      return storageService.getTripPlansByUser(userId);
    }
  },

  getById: async (id: string): Promise<TripPlan | null> => {
    try {
      const response = await apiService.getTripPlan(id);
      if (!response.success) {
        if (response.error?.includes('not found')) {
          return null;
        }
        throw new Error(response.error || 'Failed to get trip plan');
      }
      return response.data || null;
    } catch (error) {
      console.error('Error getting trip plan from backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      return storageService.getTripPlan(id);
    }
  },

  getAll: async (): Promise<TripPlan[]> => {
    try {
      // This would need to be implemented in the backend API
      const { storageService } = await import('../services/storageService');
      return storageService.getAllTripPlans();
    } catch (error) {
      console.error('Error getting all trip plans:', error);
      const { storageService } = await import('../services/storageService');
      return storageService.getAllTripPlans();
    }
  },

  update: async (id: string, updates: Partial<TripPlan>): Promise<boolean> => {
    try {
      const response = await apiService.updateTripPlan(id, updates);
      if (!response.success) {
        throw new Error(response.error || 'Failed to update trip plan');
      }
      return true;
    } catch (error) {
      console.error('Error updating trip plan in backend:', error);
      // Fallback to localStorage for offline support
      const { storageService } = await import('../services/storageService');
      return storageService.updateTripPlan(id, updates);
    }
  },

  generateItineraryNumber: (): number => {
    // This is a simple implementation - in production, this should be handled by the backend
    return Date.now();
  }
};

// Weather cache operations (still using localStorage for caching)
export const weatherCache = {
  save: async (location: string, date: string, weatherData: any) => {
    const { storageService } = await import('../services/storageService');
    storageService.saveWeatherCache(location, date, weatherData);
  },

  get: async (location: string, date: string) => {
    const { storageService } = await import('../services/storageService');
    return storageService.getWeatherCache(location, date);
  }
};

// Safety cache operations (still using localStorage for caching)
export const safetyCache = {
  save: async (destination: string, safetyData: any) => {
    const { storageService } = await import('../services/storageService');
    storageService.saveSafetyCache(destination, safetyData);
  },

  get: async (destination: string) => {
    const { storageService } = await import('../services/storageService');
    return storageService.getSafetyCache(destination);
  }
};

// Export the storage service for backward compatibility
export { storageService } from '../services/storageService';