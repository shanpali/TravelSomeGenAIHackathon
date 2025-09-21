// Browser-compatible storage service using localStorage
export interface UserPreferences {
  id?: string;
  userId: string;
  dietaryRestrictions?: string[];
  accommodationPreference?: string;
  roomFeatures?: string[];
  desiredAmenities?: string[];
  mobilityNeeds?: string;
  activityLevel?: string;
  childrenDetails?: string;
  preferredActivities?: string[];
  avoidedActivities?: string[];
  proximityRequirements?: string[];
  transportNeeds?: string;
  naturalLanguagePreferences?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TripPlan {
  id: string;
  userId: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget?: number;
  interests: string[];
  itinerary?: any;
  weather?: any;
  safety?: any;
  saved?: boolean;
  itineraryNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WeatherCache {
  location: string;
  date: string;
  weatherData: any;
  createdAt: string;
}

export interface SafetyCache {
  destination: string;
  safetyData: any;
  createdAt: string;
}

class StorageService {
  private readonly PREFIX = 'travelsome_';
  private readonly USER_PREFS_KEY = 'user_preferences';
  private readonly TRIP_PLANS_KEY = 'trip_plans';
  private readonly WEATHER_CACHE_KEY = 'weather_cache';
  private readonly SAFETY_CACHE_KEY = 'safety_cache';

  // User Preferences
  saveUserPreferences(userId: string, preferences: Partial<UserPreferences>): void {
    const existing = this.getUserPreferences(userId);
    const updated: UserPreferences = {
      ...existing,
      ...preferences,
      userId,
      updatedAt: new Date().toISOString()
    };
    
    if (!existing) {
      updated.createdAt = new Date().toISOString();
    }

    const allPrefs = this.getAllUserPreferences();
    allPrefs[userId] = updated;
    localStorage.setItem(this.PREFIX + this.USER_PREFS_KEY, JSON.stringify(allPrefs));
  }

  getUserPreferences(userId: string): UserPreferences | null {
    const allPrefs = this.getAllUserPreferences();
    return allPrefs[userId] || null;
  }

  private getAllUserPreferences(): Record<string, UserPreferences> {
    const data = localStorage.getItem(this.PREFIX + this.USER_PREFS_KEY);
    return data ? JSON.parse(data) : {};
  }

  private getAllTripPlansData(): Record<string, TripPlan> {
    const data = localStorage.getItem(this.PREFIX + this.TRIP_PLANS_KEY);
    return data ? JSON.parse(data) : {};
  }

  // Trip Plans
  saveTripPlan(tripData: Omit<TripPlan, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = 'trip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const trip: TripPlan = {
      ...tripData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const allTrips = this.getAllTripPlansData();
    allTrips[id] = trip;
    localStorage.setItem(this.PREFIX + this.TRIP_PLANS_KEY, JSON.stringify(allTrips));
    
    return id;
  }

  getTripPlan(id: string): TripPlan | null {
    const allTrips = this.getAllTripPlansData();
    return allTrips[id] || null;
  }

  getTripPlansByUser(userId: string): TripPlan[] {
    const allTrips = this.getAllTripPlansData();
    return Object.values(allTrips)
      .filter(trip => trip.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getAllTripPlans(): TripPlan[] {
    const allTrips = this.getAllTripPlansData();
    return Object.values(allTrips)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  updateTripPlan(id: string, updates: Partial<TripPlan>): boolean {
    const allTrips = this.getAllTripPlansData();
    const trip = allTrips[id];
    
    if (!trip) {
      return false;
    }

    const updatedTrip: TripPlan = {
      ...trip,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    allTrips[id] = updatedTrip;
    localStorage.setItem(this.PREFIX + this.TRIP_PLANS_KEY, JSON.stringify(allTrips));
    return true;
  }

  generateItineraryNumber(): number {
    const allTrips = this.getAllTripPlansData();
    const existingNumbers = Object.values(allTrips)
      .map(trip => trip.itineraryNumber || 0)
      .filter(num => num > 0);
    
    return existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
  }

  // Weather Cache
  saveWeatherCache(location: string, date: string, weatherData: any): void {
    const cache: WeatherCache = {
      location,
      date,
      weatherData,
      createdAt: new Date().toISOString()
    };

    const allCache = this.getAllWeatherCache();
    const key = `${location}_${date}`;
    allCache[key] = cache;
    localStorage.setItem(this.PREFIX + this.WEATHER_CACHE_KEY, JSON.stringify(allCache));
  }

  getWeatherCache(location: string, date: string): any | null {
    const allCache = this.getAllWeatherCache();
    const key = `${location}_${date}`;
    const cached = allCache[key];
    
    if (cached) {
      // Check if cache is still valid (24 hours)
      const cacheAge = Date.now() - new Date(cached.createdAt).getTime();
      if (cacheAge < 24 * 60 * 60 * 1000) {
        return cached.weatherData;
      }
    }
    
    return null;
  }

  private getAllWeatherCache(): Record<string, WeatherCache> {
    const data = localStorage.getItem(this.PREFIX + this.WEATHER_CACHE_KEY);
    return data ? JSON.parse(data) : {};
  }

  // Safety Cache
  saveSafetyCache(destination: string, safetyData: any): void {
    const cache: SafetyCache = {
      destination,
      safetyData,
      createdAt: new Date().toISOString()
    };

    const allCache = this.getAllSafetyCache();
    allCache[destination] = cache;
    localStorage.setItem(this.PREFIX + this.SAFETY_CACHE_KEY, JSON.stringify(allCache));
  }

  getSafetyCache(destination: string): any | null {
    const allCache = this.getAllSafetyCache();
    const cached = allCache[destination];
    
    if (cached) {
      // Check if cache is still valid (7 days)
      const cacheAge = Date.now() - new Date(cached.createdAt).getTime();
      if (cacheAge < 7 * 24 * 60 * 60 * 1000) {
        return cached.safetyData;
      }
    }
    
    return null;
  }

  private getAllSafetyCache(): Record<string, SafetyCache> {
    const data = localStorage.getItem(this.PREFIX + this.SAFETY_CACHE_KEY);
    return data ? JSON.parse(data) : {};
  }

  // Utility methods
  clearAllData(): void {
    const keys = Object.keys(localStorage).filter(key => key.startsWith(this.PREFIX));
    keys.forEach(key => localStorage.removeItem(key));
  }

  exportData(): string {
    const data = {
      userPreferences: this.getAllUserPreferences(),
      tripPlans: this.getAllTripPlans(),
      weatherCache: this.getAllWeatherCache(),
      safetyCache: this.getAllSafetyCache()
    };
    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      if (data.userPreferences) {
        localStorage.setItem(this.PREFIX + this.USER_PREFS_KEY, JSON.stringify(data.userPreferences));
      }
      if (data.tripPlans) {
        localStorage.setItem(this.PREFIX + this.TRIP_PLANS_KEY, JSON.stringify(data.tripPlans));
      }
      if (data.weatherCache) {
        localStorage.setItem(this.PREFIX + this.WEATHER_CACHE_KEY, JSON.stringify(data.weatherCache));
      }
      if (data.safetyCache) {
        localStorage.setItem(this.PREFIX + this.SAFETY_CACHE_KEY, JSON.stringify(data.safetyCache));
      }
    } catch (error) {
      console.error('Error importing data:', error);
      throw new Error('Invalid data format');
    }
  }
}

export const storageService = new StorageService();
