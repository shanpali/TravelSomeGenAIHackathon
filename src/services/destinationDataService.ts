import { GeminiService } from './geminiService';

export interface DestinationStatus {
  name: string;
  weather: {
    mood: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';
    temperature: number;
    condition: string;
    icon: string;
  };
  safety: {
    level: 'safe' | 'caution' | 'warning' | 'danger';
    issues: string[];
    score: number; // 1-10, 10 being safest
  };
  lastUpdated: string;
}

// Mock data for demonstration - in production, this would fetch real data
const mockDestinationData: Record<string, DestinationStatus> = {
  'Mumbai, Maharashtra': {
    name: 'Mumbai, Maharashtra',
    weather: {
      mood: 'cloudy',
      temperature: 28,
      condition: 'Partly Cloudy with High Humidity',
      icon: '☁️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Delhi, India': {
    name: 'Delhi, India',
    weather: {
      mood: 'sunny',
      temperature: 32,
      condition: 'Clear Sky with Smog',
      icon: '☀️'
    },
    safety: {
      level: 'caution',
      issues: ['High pollution levels (AQI 150+)', 'Traffic congestion'],
      score: 6
    },
    lastUpdated: new Date().toISOString()
  },
  'Bangalore, Karnataka': {
    name: 'Bangalore, Karnataka',
    weather: {
      mood: 'rainy',
      temperature: 24,
      condition: 'Light Rain with Cool Breeze',
      icon: '🌧️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 9
    },
    lastUpdated: new Date().toISOString()
  },
  'Goa, India': {
    name: 'Goa, India',
    weather: {
      mood: 'sunny',
      temperature: 30,
      condition: 'Perfect Beach Weather',
      icon: '🏖️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Kerala, India': {
    name: 'Kerala, India',
    weather: {
      mood: 'rainy',
      temperature: 26,
      condition: 'Monsoon Season - Heavy Rains',
      icon: '🌧️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 9
    },
    lastUpdated: new Date().toISOString()
  },
  'Rajasthan, India': {
    name: 'Rajasthan, India',
    weather: {
      mood: 'sunny',
      temperature: 35,
      condition: 'Hot and Dry Desert Climate',
      icon: '🌞'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Himachal Pradesh, India': {
    name: 'Himachal Pradesh, India',
    weather: {
      mood: 'snowy',
      temperature: 8,
      condition: 'Heavy Snow in Mountains',
      icon: '❄️'
    },
    safety: {
      level: 'caution',
      issues: ['Slippery road conditions', 'Avalanche risk in higher areas', 'Limited mobile connectivity'],
      score: 7
    },
    lastUpdated: new Date().toISOString()
  },
  'Kashmir, India': {
    name: 'Kashmir, India',
    weather: {
      mood: 'snowy',
      temperature: 5,
      condition: 'Heavy Snow with Blizzard Conditions',
      icon: '❄️'
    },
    safety: {
      level: 'warning',
      issues: ['Security advisories in some areas', 'Extreme weather conditions', 'Limited access to remote areas'],
      score: 5
    },
    lastUpdated: new Date().toISOString()
  },
  'Pondicherry, India': {
    name: 'Pondicherry, India',
    weather: {
      mood: 'sunny',
      temperature: 29,
      condition: 'Pleasant Coastal Weather',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 9
    },
    lastUpdated: new Date().toISOString()
  },
  'Kolkata, West Bengal': {
    name: 'Kolkata, West Bengal',
    weather: {
      mood: 'cloudy',
      temperature: 27,
      condition: 'Humid with Occasional Drizzle',
      icon: '☁️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Chennai, Tamil Nadu': {
    name: 'Chennai, Tamil Nadu',
    weather: {
      mood: 'sunny',
      temperature: 31,
      condition: 'Hot and Humid Coastal Weather',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Hyderabad, Telangana': {
    name: 'Hyderabad, Telangana',
    weather: {
      mood: 'sunny',
      temperature: 33,
      condition: 'Hot and Dry with Clear Skies',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Pune, Maharashtra': {
    name: 'Pune, Maharashtra',
    weather: {
      mood: 'sunny',
      temperature: 29,
      condition: 'Pleasant Weather with Cool Breeze',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 9
    },
    lastUpdated: new Date().toISOString()
  },
  'Jaipur, Rajasthan': {
    name: 'Jaipur, Rajasthan',
    weather: {
      mood: 'sunny',
      temperature: 34,
      condition: 'Hot Desert Weather',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Udaipur, Rajasthan': {
    name: 'Udaipur, Rajasthan',
    weather: {
      mood: 'sunny',
      temperature: 32,
      condition: 'Warm with Clear Lake Views',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Agra, Uttar Pradesh': {
    name: 'Agra, Uttar Pradesh',
    weather: {
      mood: 'sunny',
      temperature: 30,
      condition: 'Clear Sky with Good Visibility',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 7
    },
    lastUpdated: new Date().toISOString()
  },
  'Varanasi, Uttar Pradesh': {
    name: 'Varanasi, Uttar Pradesh',
    weather: {
      mood: 'sunny',
      temperature: 28,
      condition: 'Pleasant Weather for Spiritual Journey',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 7
    },
    lastUpdated: new Date().toISOString()
  },
  'Rishikesh, Uttarakhand': {
    name: 'Rishikesh, Uttarakhand',
    weather: {
      mood: 'sunny',
      temperature: 26,
      condition: 'Perfect for Yoga and Adventure',
      icon: '☀️'
    },
    safety: {
      level: 'safe',
      issues: [],
      score: 8
    },
    lastUpdated: new Date().toISOString()
  },
  'Manali, Himachal Pradesh': {
    name: 'Manali, Himachal Pradesh',
    weather: {
      mood: 'snowy',
      temperature: 6,
      condition: 'Heavy Snow in Hill Station',
      icon: '❄️'
    },
    safety: {
      level: 'caution',
      issues: ['Slippery mountain roads', 'Cold weather gear required', 'Possible road closures'],
      score: 6
    },
    lastUpdated: new Date().toISOString()
  },
  'Shimla, Himachal Pradesh': {
    name: 'Shimla, Himachal Pradesh',
    weather: {
      mood: 'snowy',
      temperature: 4,
      condition: 'Heavy Snow in Queen of Hills',
      icon: '❄️'
    },
    safety: {
      level: 'caution',
      issues: ['Extreme cold conditions', 'Mountain road safety', 'Limited visibility'],
      score: 6
    },
    lastUpdated: new Date().toISOString()
  }
};

export class DestinationDataService {
  static async getDestinationStatus(destination: string): Promise<DestinationStatus | null> {
    try {
      // Check if we have cached data
      const cached = mockDestinationData[destination];
      if (cached) {
        return cached;
      }

      // In production, this would make real API calls to weather and news services
      // For now, we'll use Gemini to generate realistic data
      const weatherPrompt = `Generate current weather and safety information for ${destination} in India. 
      Return JSON format with weather mood (sunny/cloudy/rainy/stormy/snowy), temperature, condition, 
      safety level (safe/caution/warning/danger), issues array, and safety score (1-10).`;

      try {
        const response = await GeminiService.generateText(weatherPrompt);
        // Parse the response and return structured data
        // For now, return a default safe status
        return {
          name: destination,
          weather: {
            mood: 'sunny',
            temperature: 28,
            condition: 'Good weather',
            icon: '☀️'
          },
          safety: {
            level: 'safe',
            issues: [],
            score: 8
          },
          lastUpdated: new Date().toISOString()
        };
      } catch (error) {
        console.warn('Failed to fetch real-time data, using default:', error);
        return {
          name: destination,
          weather: {
            mood: 'sunny',
            temperature: 28,
            condition: 'Good weather',
            icon: '☀️'
          },
          safety: {
            level: 'safe',
            issues: [],
            score: 8
          },
          lastUpdated: new Date().toISOString()
        };
      }
    } catch (error) {
      console.error('Error fetching destination status:', error);
      return null;
    }
  }

  static async getMultipleDestinationStatuses(destinations: string[]): Promise<Record<string, DestinationStatus>> {
    const results: Record<string, DestinationStatus> = {};
    
    // Process destinations in parallel
    const promises = destinations.map(async (dest) => {
      const status = await this.getDestinationStatus(dest);
      if (status) {
        results[dest] = status;
      }
    });

    await Promise.all(promises);
    return results;
  }

  static getWeatherIcon(mood: string): string {
    const icons: Record<string, string> = {
      'sunny': '☀️',
      'cloudy': '☁️',
      'rainy': '🌧️',
      'stormy': '⛈️',
      'snowy': '❄️'
    };
    return icons[mood] || '☀️';
  }

  static getSafetyIcon(level: string): string {
    const icons: Record<string, string> = {
      'safe': '🟢',
      'caution': '🟡',
      'warning': '🟠',
      'danger': '🔴'
    };
    return icons[level] || '🟢';
  }

  static getSafetyColor(level: string): string {
    const colors: Record<string, string> = {
      'safe': 'text-green-600',
      'caution': 'text-yellow-600',
      'warning': 'text-orange-600',
      'danger': 'text-red-600'
    };
    return colors[level] || 'text-green-600';
  }
}
