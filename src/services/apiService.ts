// Backend API service for TravelSome
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface UserPreferencesRequest {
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
}

export interface UserPreferencesResponse {
  id: number;
  userId: string;
  dietaryRestrictions?: string;
  accommodationPreference?: string;
  roomFeatures?: string;
  desiredAmenities?: string;
  mobilityNeeds?: string;
  activityLevel?: string;
  childrenDetails?: string;
  preferredActivities?: string;
  avoidedActivities?: string;
  proximityRequirements?: string;
  transportNeeds?: string;
  naturalLanguagePreferences?: string;
  createdAt: string;
  updatedAt: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // User Preferences API
  async saveUserPreferences(
    userId: string,
    preferences: Partial<UserPreferencesRequest>
  ): Promise<ApiResponse<UserPreferencesResponse>> {
    return this.request<UserPreferencesResponse>('/preferences', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        ...preferences,
      }),
    });
  }

  async getUserPreferences(
    userId: string
  ): Promise<ApiResponse<UserPreferencesResponse>> {
    return this.request<UserPreferencesResponse>(`/preferences/${userId}`);
  }

  async updateUserPreferences(
    userId: string,
    preferences: Partial<UserPreferencesRequest>
  ): Promise<ApiResponse<UserPreferencesResponse>> {
    return this.request<UserPreferencesResponse>(`/preferences/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  }

  async deleteUserPreferences(
    userId: string
  ): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/preferences/${userId}`, {
      method: 'DELETE',
    });
  }

  // Trip Plans API
  async saveTripPlan(tripData: any): Promise<ApiResponse<{ id: string }>> {
    return this.request<{ id: string }>('/trips', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  }

  async getTripPlan(id: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/trips/${id}`);
  }

  async getTripPlansByUser(userId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/trips/user/${userId}`);
  }

  async updateTripPlan(
    id: string,
    updates: any
  ): Promise<ApiResponse<any>> {
    return this.request<any>(`/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTripPlan(id: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/trips/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>> {
    return this.request<{ status: string; timestamp: string }>('/health');
  }
}

export const apiService = new ApiService();
