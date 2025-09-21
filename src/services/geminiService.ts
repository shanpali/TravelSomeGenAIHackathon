import { GoogleGenerativeAI } from '@google/generative-ai';

// Google Cloud AI Configuration
const API_KEY = process.env.REACT_APP_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

// Multiple Gemini models for different use cases
const model = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 4096,
  }
});
const flashModel = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 2048,
  }
});
const visionModel = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 2048,
  }
});

// Helper function to extract and parse JSON from responses
function extractJsonFromResponse(text: string): any {
  try {
    // First try to parse as direct JSON
    return JSON.parse(text);
  } catch {
    try {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1]);
        } catch (e) {
          console.warn('Failed to parse markdown JSON:', e);
        }
      }
      
      // Try to find JSON object in the text
      const jsonObjectMatch = text.match(/\{[\s\S]*\}/);
      if (jsonObjectMatch) {
        try {
          return JSON.parse(jsonObjectMatch[0]);
        } catch (e) {
          console.warn('Failed to parse object JSON:', e);
        }
      }
      
      // Try to find JSON array in the text
      const jsonArrayMatch = text.match(/\[[\s\S]*\]/);
      if (jsonArrayMatch) {
        try {
          return JSON.parse(jsonArrayMatch[0]);
        } catch (e) {
          console.warn('Failed to parse array JSON:', e);
        }
      }
      
      // If no JSON found, return a structured response
      return {
        response: text,
        source: 'Gemini Service',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.warn('Failed to extract JSON from response:', error);
      
        // Try to fix common JSON issues
        try {
          let fixedText = text;
          
          // Fix common JSON issues
          fixedText = fixedText
            // Fix single quotes to double quotes
            .replace(/'/g, '"')
            // Fix unquoted property names
            .replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
            // Fix trailing commas
            .replace(/,(\s*[}\]])/g, '$1')
            // Fix missing commas between array elements
            .replace(/\]\s*\[/g, '],[')
            // Fix missing commas between object properties
            .replace(/}\s*{/g, '},{')
            // Fix unescaped quotes in strings
            .replace(/"([^"]*)"([^"]*)"([^"]*)":/g, '"$1\\"$2\\"$3":')
            // Fix newlines in strings
            .replace(/"([^"]*)\n([^"]*)"/g, '"$1\\n$2"')
            // Fix missing commas in arrays (more aggressive)
            .replace(/"\s*\n\s*"/g, '", "')
            // Fix missing commas before closing brackets
            .replace(/([^,}\]])\s*(\]|\})/g, '$1$2')
            // Fix missing commas after opening brackets
            .replace(/(\[|\{)\s*([^,}\]]+?)\s*(\]|\})/g, '$1$2$3')
            // Fix specific array issues - missing commas between array items
            .replace(/"\s*"\s*"/g, '", "')
            // Fix missing commas in object arrays
            .replace(/\}\s*\{/g, '}, {')
            // Fix missing commas after strings in arrays
            .replace(/"\s*"/g, '", "')
            // Fix missing commas after numbers in arrays
            .replace(/(\d+)\s*(\d+)/g, '$1, $2')
            // Fix missing commas after booleans in arrays
            .replace(/(true|false)\s*(true|false)/g, '$1, $2');
          
          // Try to find and parse the fixed JSON
          const jsonObjectMatch = fixedText.match(/\{[\s\S]*\}/);
          if (jsonObjectMatch) {
            try {
              return JSON.parse(jsonObjectMatch[0]);
            } catch (parseError) {
              console.warn('Still failed to parse fixed object JSON:', parseError);
            }
          }
          
          const jsonArrayMatch = fixedText.match(/\[[\s\S]*\]/);
          if (jsonArrayMatch) {
            try {
              return JSON.parse(jsonArrayMatch[0]);
            } catch (parseError) {
              console.warn('Still failed to parse fixed array JSON:', parseError);
            }
          }
          
          // Try to extract and fix specific problematic areas
          const lines = fixedText.split('\n');
          if (lines.length >= 19) {
            console.log('Line 19 content:', lines[18]);
            console.log('Characters around position 912:', fixedText.substring(910, 920));
          }
          
          // Try a more sophisticated approach - find and fix array issues
          try {
            // Look for common array patterns that cause issues
            const arrayPattern = /\[([\s\S]*?)\]/g;
            let match;
            while ((match = arrayPattern.exec(fixedText)) !== null) {
              const arrayContent = match[1];
              // Fix missing commas between array elements
              const fixedArrayContent = arrayContent
                .replace(/"\s*"/g, '", "')
                .replace(/\}\s*\{/g, '}, {')
                .replace(/(\d+)\s*(\d+)/g, '$1, $2')
                .replace(/(true|false)\s*(true|false)/g, '$1, $2');
              
              if (fixedArrayContent !== arrayContent) {
                fixedText = fixedText.replace(arrayContent, fixedArrayContent);
                console.log('Fixed array content:', fixedArrayContent);
              }
            }
            
            // Try parsing the fixed text again
            const jsonObjectMatch = fixedText.match(/\{[\s\S]*\}/);
            if (jsonObjectMatch) {
              try {
                return JSON.parse(jsonObjectMatch[0]);
              } catch (e) {
                console.warn('Still failed after array fixing:', e);
              }
            }
          } catch (arrayFixError) {
            console.warn('Array fixing failed:', arrayFixError);
          }
          
        } catch (fixError) {
          console.warn('Failed to fix JSON:', fixError);
        }
      
      return {
        response: text,
        source: 'Gemini Service',
        timestamp: new Date().toISOString(),
        error: 'Failed to parse JSON response'
      };
    }
  }
}

export interface TripPreferences {
  destination: string;
  startDate: string;
  endDate: string;
  budget?: number;
  interests: string[];
  dietaryRestrictions?: string[];
  accommodationPreference?: string;
  mobilityNeeds?: string;
  childrenDetails?: string;
  activityLevel?: string;
  naturalLanguagePreferences?: string;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  packingSuggestions: string[];
  activityRecommendations: string[];
}

export interface SafetyData {
  safetyScore: number;
  advisories: string[];
  emergencyContacts: { name: string; number: string }[];
  riskFactors: string[];
  recommendations: string[];
}

export interface ItineraryItem {
  day: number;
  date: string;
  activities: {
    time: string;
    title: string;
    description: string;
    location: string;
    duration: string;
    cost?: number;
    bookingRequired: boolean;
    weatherDependent: boolean;
  }[];
  meals: {
    time: string;
    restaurant: string;
    cuisine: string;
    location: string;
    cost?: number;
    dietaryFriendly: boolean;
  }[];
  accommodation: {
    name: string;
    type: string;
    location: string;
    amenities: string[];
    cost?: number;
  };
}

export class GeminiService {
  // General text generation method
  static async generateText(prompt: string): Promise<string> {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating text:', error);
      throw error;
    }
  }

  // Enhanced itinerary generation with Google Cloud AI
  static async generateItinerary(preferences: TripPreferences): Promise<ItineraryItem[]> {
    const prompt = `
    Create a detailed day-by-day itinerary for a trip to ${preferences.destination} from ${preferences.startDate} to ${preferences.endDate}.
    
    User Preferences:
    - Budget: ${preferences.budget ? `₹${preferences.budget.toLocaleString('en-IN')}` : 'Flexible'}
    - Interests: ${preferences.interests.join(', ')}
    - Dietary Restrictions: ${preferences.dietaryRestrictions?.join(', ') || 'None'}
    - Accommodation: ${preferences.accommodationPreference || 'Standard'}
    - Mobility Needs: ${preferences.mobilityNeeds || 'None'}
    - Children: ${preferences.childrenDetails || 'None'}
    - Activity Level: ${preferences.activityLevel || 'Moderate'}
    - Additional Preferences: ${preferences.naturalLanguagePreferences || 'None'}

    Please provide a comprehensive itinerary with:
    1. Daily activities with specific times, locations, and descriptions
    2. Meal recommendations that consider dietary restrictions
    3. Accommodation suggestions
    4. Cost estimates where applicable
    5. Weather-dependent activity alternatives
    6. Booking requirements

    Format the response as a valid JSON array of itinerary items. Ensure all property names are double-quoted, all strings use double quotes, and there are no trailing commas.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Gemini API Response:', text);
      
      // Extract JSON from response
      try {
        return extractJsonFromResponse(text);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.log('Raw Response:', text);
        // Return a fallback itinerary
        return this.generateFallbackItinerary(preferences);
      }
      
      console.warn('No JSON array found in response, generating fallback itinerary');
      return this.generateFallbackItinerary(preferences);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      // Return a fallback itinerary instead of throwing
      return this.generateFallbackItinerary(preferences);
    }
  }

  // Fallback itinerary generation when AI fails
  static generateFallbackItinerary(preferences: TripPreferences): ItineraryItem[] {
    const startDate = new Date(preferences.startDate);
    const endDate = new Date(preferences.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const itinerary: ItineraryItem[] = [];
    
    for (let i = 0; i < days; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const dayItinerary: ItineraryItem = {
        day: i + 1,
        date: currentDate.toISOString().split('T')[0],
        activities: [
          {
            time: '09:00',
            title: `Morning Exploration in ${preferences.destination}`,
            description: `Start your day with a guided tour of the city's main attractions`,
            location: 'City Center',
            duration: '2-3 hours',
            cost: preferences.budget ? Math.floor(preferences.budget / days / 3) : 2000,
            bookingRequired: true,
            weatherDependent: false
          },
          {
            time: '14:00',
            title: `Cultural Experience`,
            description: `Visit local museums, galleries, or cultural sites`,
            location: 'Cultural District',
            duration: '2-3 hours',
            cost: preferences.budget ? Math.floor(preferences.budget / days / 4) : 1200,
            bookingRequired: false,
            weatherDependent: false
          }
        ],
        meals: [
          {
            time: '12:00',
            restaurant: 'Local Restaurant',
            cuisine: 'Local Cuisine',
            location: 'City Center',
            cost: preferences.budget ? Math.floor(preferences.budget / days / 5) : 500,
            dietaryFriendly: true
          },
          {
            time: '19:00',
            restaurant: 'Evening Dining',
            cuisine: 'Fine Dining',
            location: 'Downtown',
            cost: preferences.budget ? Math.floor(preferences.budget / days / 3) : 800,
            dietaryFriendly: true
          }
        ],
        accommodation: {
          name: 'Recommended Hotel',
          type: preferences.accommodationPreference || 'Hotel',
          location: 'City Center',
          amenities: ['WiFi', 'Breakfast', 'Concierge'],
          cost: preferences.budget ? Math.floor(preferences.budget / days / 2) : 4000
        }
      };
      
      itinerary.push(dayItinerary);
    }
    
    return itinerary;
  }

  static async getWeatherData(location: string, date: string): Promise<WeatherData> {
    const prompt = `
    Provide detailed weather information for ${location} on ${date}.
    
    Include:
    1. Temperature (in Celsius)
    2. Weather condition (sunny, rainy, cloudy, etc.)
    3. Humidity percentage
    4. Wind speed (km/h)
    5. Precipitation chance (percentage)
    6. Packing suggestions based on the weather
    7. Activity recommendations suitable for the weather conditions
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. All array elements must be separated by commas
    6. No newlines inside string values
    7. No single quotes anywhere
    8. No markdown formatting or code blocks
    
    Generated response should be in json format and properly structured.
    
    Required JSON structure:
    {
      "temperature": 25,
      "condition": "Sunny",
      "humidity": 60,
      "windSpeed": 10,
      "precipitation": 0,
      "packingSuggestions": ["item1", "item2"],
      "activityRecommendations": ["activity1", "activity2"]
    }
    `;

    try {
      const result = await flashModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Weather data raw response:', text);
      
      let parsed;
      try {
        parsed = extractJsonFromResponse(text);
        console.log('Weather data parsed:', parsed);
      } catch (parseError) {
        console.error('Error in extractJsonFromResponse:', parseError);
        parsed = { error: 'JSON parsing failed', response: text };
      }
      
      // If parsing failed, throw error to retry or fix the issue
      if (parsed.error || !parsed.temperature) {
        console.error('Failed to parse weather data:', parsed);
        throw new Error('Could not parse weather data from AI response');
      }
      
      return parsed;
    } catch (error) {
      console.error('Error getting weather data:', error);
      throw error;
    }
  }

  static async getSafetyData(destination: string): Promise<SafetyData> {
    const prompt = `
    Analyze the safety situation for ${destination} and provide comprehensive safety information.
    
    Include:
    1. Overall safety score (1-10, where 10 is safest)
    2. Current safety advisories and warnings
    3. Emergency contact numbers (police, medical, embassy)
    4. Identified risk factors
    5. Safety recommendations for travelers
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. All array elements must be separated by commas
    6. No newlines inside string values
    7. No single quotes anywhere
    8. No markdown formatting or code blocks
    
    Generated response should be in json format and properly structured.
    
    Required JSON structure:
    {
      "safetyScore": 8,
      "advisories": ["string1", "string2"],
      "emergencyContacts": [{"name": "Police", "number": "100"}],
      "riskFactors": ["risk1", "risk2"],
      "recommendations": ["rec1", "rec2"]
    }
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Safety data raw response:', text);
      console.log('Text length:', text.length);
      console.log('Characters around position 912:', text.substring(910, 920));
      
      let parsed;
      try {
        parsed = extractJsonFromResponse(text);
        console.log('Safety data parsed:', parsed);
      } catch (parseError) {
        console.error('Error in extractJsonFromResponse:', parseError);
        parsed = { error: 'JSON parsing failed', response: text };
      }
      
      // If parsing failed, throw error to retry or fix the issue
      if (parsed.error || !parsed.safetyScore) {
        console.error('Failed to parse safety data:', parsed);
        throw new Error('Could not parse safety data from AI response');
      }
      
      return parsed;
    } catch (error) {
      console.error('Error getting safety data:', error);
      throw error;
    }
  }

  static async getSocialContent(destination: string): Promise<any> {
    const prompt = `
    Provide recent social media content and visual inspiration for ${destination}.
    
    Include:
    1. Popular Instagram hashtags for the destination
    2. Must-visit photo spots and landmarks
    3. Local food recommendations with visual appeal
    4. Cultural events and festivals
    5. Hidden gems and off-the-beaten-path locations
    6. Seasonal highlights and best times to visit
    
    Format as JSON with relevant social media insights and visual recommendations.
    `;

    try {
      const result = await flashModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return extractJsonFromResponse(text);
    } catch (error) {
      console.error('Error getting social content:', error);
      throw error;
    }
  }

  static async analyzePreferences(naturalLanguage: string): Promise<any> {
    const prompt = `
    Analyze the following travel preferences and return ONLY valid JSON:

    User Input: "${naturalLanguage}"

    CRITICAL: Return ONLY valid JSON in this exact format:
    {
      "dietaryRestrictions": ["vegetarian", "vegan", "gluten-free", "halal", "kosher", "jain", "no restrictions"],
      "accommodationPreferences": "hotel, resort, apartment, villa, hostel, bed & breakfast, vacation rental, luxury hotel, budget hotel, boutique hotel, heritage hotel, palace hotel, homestay, guest house, ashram",
      "activityPreferences": ["sightseeing", "museums", "beaches", "trekking", "adventure sports", "wildlife safaris", "shopping", "nightlife", "food tours", "cultural events", "spiritual tourism", "relaxation", "photography", "wildlife watching", "historical sites", "art galleries", "music festivals", "ayurveda & wellness", "spa & wellness", "temple visits", "festival celebrations", "local handicrafts", "street food tours"],
      "budgetRange": "budget, mid-range, luxury, flexible",
      "travelStyle": "adventure, cultural, relaxation, luxury, budget, family, romantic, solo, business",
      "specialRequirements": "wheelchair accessible, pregnant, elderly-friendly, children-friendly, pet-friendly, none",
      "interests": ["sightseeing", "museums", "beaches", "trekking", "adventure sports", "wildlife safaris", "shopping", "nightlife", "food tours", "cultural events", "spiritual tourism", "relaxation", "photography", "wildlife watching", "historical sites", "art galleries", "music festivals", "ayurveda & wellness", "spa & wellness", "temple visits", "festival celebrations", "local handicrafts", "street food tours"]
    }

    Rules:
    - Return ONLY the JSON object, no other text
    - All property names must be in double quotes
    - All string values must be in double quotes
    - Arrays must contain only the relevant items from the user input
    - If no specific preference is mentioned, use appropriate defaults
    - Do NOT include any markdown formatting or code blocks
    `;

    try {
      const result = await flashModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Raw Gemini response for preferences:', text);
      
      // Use a more robust JSON extraction
      return this.extractJsonFromText(text);
    } catch (error) {
      console.error('Error analyzing preferences:', error);
      // Return a fallback response
      return this.getFallbackPreferences(naturalLanguage);
    }
  }

  // Improved JSON extraction method
  static extractJsonFromText(text: string): any {
    try {
      // First, try to find and extract JSON from the text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonString = jsonMatch[0];
        console.log('Extracted JSON string:', jsonString);
        
        // Try to parse the JSON directly
        try {
          return JSON.parse(jsonString);
        } catch (parseError) {
          console.warn('Direct JSON parse failed, attempting to fix:', parseError);
          
          // Try to fix common JSON issues
          let fixedJson = jsonString
            // Fix single quotes to double quotes
            .replace(/'/g, '"')
            // Fix unquoted property names
            .replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
            // Fix trailing commas
            .replace(/,(\s*[}\]])/g, '$1')
            // Fix missing commas between array elements
            .replace(/"\s*"/g, '", "')
            // Fix missing commas between objects
            .replace(/\}\s*\{/g, '}, {');
          
          console.log('Fixed JSON string:', fixedJson);
          return JSON.parse(fixedJson);
        }
      }
      
      // If no JSON object found, try to find JSON array
      const arrayMatch = text.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        return JSON.parse(arrayMatch[0]);
      }
      
      // If no JSON found, return a structured response
      return {
        response: text,
        source: 'Gemini Service',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to extract JSON from text:', error);
      return {
        error: 'Failed to parse JSON response',
        response: text,
        source: 'Gemini Service',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Fallback preferences when AI analysis fails
  static getFallbackPreferences(naturalLanguage: string): any {
    const lowerText = naturalLanguage.toLowerCase();
    
    // Simple keyword-based analysis
    const dietaryRestrictions = [];
    if (lowerText.includes('vegetarian') || lowerText.includes('veggie')) dietaryRestrictions.push('Vegetarian');
    if (lowerText.includes('vegan')) dietaryRestrictions.push('Vegan');
    if (lowerText.includes('jain')) dietaryRestrictions.push('Jain');
    if (lowerText.includes('gluten-free') || lowerText.includes('gluten free')) dietaryRestrictions.push('Gluten-free');
    if (lowerText.includes('halal')) dietaryRestrictions.push('Halal');
    if (lowerText.includes('kosher')) dietaryRestrictions.push('Kosher');
    
    const accommodationPreferences = [];
    if (lowerText.includes('sea facing') || lowerText.includes('sea view') || lowerText.includes('ocean view')) accommodationPreferences.push('Sea view');
    if (lowerText.includes('jacuzzi')) accommodationPreferences.push('Jacuzzi');
    if (lowerText.includes('hotel')) accommodationPreferences.push('Hotel');
    if (lowerText.includes('resort')) accommodationPreferences.push('Resort');
    if (lowerText.includes('villa')) accommodationPreferences.push('Villa');
    
    const activityPreferences = [];
    if (lowerText.includes('sightseeing')) activityPreferences.push('Sightseeing');
    if (lowerText.includes('beach')) activityPreferences.push('Beaches');
    if (lowerText.includes('adventure')) activityPreferences.push('Adventure sports');
    if (lowerText.includes('culture') || lowerText.includes('cultural')) activityPreferences.push('Cultural events');
    if (lowerText.includes('food') || lowerText.includes('dining')) activityPreferences.push('Food tours');
    if (lowerText.includes('shopping')) activityPreferences.push('Shopping');
    if (lowerText.includes('relaxation') || lowerText.includes('relax')) activityPreferences.push('Relaxation');
    
    const specialRequirements = [];
    if (lowerText.includes('pregnant') || lowerText.includes('pregnancy')) specialRequirements.push('Pregnant');
    if (lowerText.includes('wheelchair') || lowerText.includes('accessible')) specialRequirements.push('Wheelchair accessible');
    if (lowerText.includes('children') || lowerText.includes('kids') || lowerText.includes('family')) specialRequirements.push('Children-friendly');
    
    return {
      dietaryRestrictions: dietaryRestrictions.length > 0 ? dietaryRestrictions : ['No restrictions'],
      accommodationPreferences: accommodationPreferences.length > 0 ? accommodationPreferences.join(', ') : 'Standard',
      activityPreferences: activityPreferences.length > 0 ? activityPreferences : ['Sightseeing'],
      budgetRange: 'flexible',
      travelStyle: 'cultural',
      specialRequirements: specialRequirements.length > 0 ? specialRequirements.join(', ') : 'None',
      interests: activityPreferences.length > 0 ? activityPreferences : ['Sightseeing']
    };
  }

  // Google Cloud AI: Real-time translation for travel
  static async translateText(text: string, targetLanguage: string, sourceLanguage: string = 'auto'): Promise<string> {
    const prompt = `
    Translate the following text from ${sourceLanguage} to ${targetLanguage} for travel context:
    
    Text: "${text}"
    
    Provide only the translation, maintaining the travel context and cultural nuances.
    `;

    try {
      const result = await flashModel.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original text if translation fails
    }
  }

  // Google Cloud AI: Dynamic pricing analysis
  static async analyzeDynamicPricing(destination: string, dates: { start: string; end: string }): Promise<any> {
    const prompt = `
    Analyze dynamic pricing patterns for ${destination} from ${dates.start} to ${dates.end}:
    
    1. Seasonal pricing trends
    2. Day-of-week pricing variations
    3. Booking timing recommendations
    4. Cost-saving opportunities
    5. Peak vs off-peak analysis
    6. Alternative date suggestions
    7. Budget optimization tips
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Pricing analysis error:', error);
      return { error: 'Pricing analysis failed' };
    }
  }

  // Google Cloud AI: Cultural event detection
  static async detectCulturalEvents(destination: string, dates: { start: string; end: string }): Promise<any> {
    const prompt = `
    Identify cultural events, festivals, and special occasions in ${destination} from ${dates.start} to ${dates.end}:
    
    1. Major festivals and celebrations
    2. Cultural events and exhibitions
    3. Local holidays and observances
    4. Seasonal activities
    5. Community events
    6. Religious observances
    7. Art and music events
    8. Food and culinary events
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Cultural events detection error:', error);
      return { error: 'Cultural events detection failed' };
    }
  }

  // Google Cloud AI: Sustainability analysis
  static async analyzeSustainability(destination: string, itinerary: any): Promise<any> {
    const prompt = `
    Analyze the environmental sustainability of this travel itinerary for ${destination}:
    
    Itinerary: ${JSON.stringify(itinerary, null, 2)}
    
    Provide:
    1. Carbon footprint estimation
    2. Sustainable transportation options
    3. Eco-friendly accommodation suggestions
    4. Sustainable activity recommendations
    5. Local environmental initiatives
    6. Waste reduction tips
    7. Community impact assessment
    8. Green certification opportunities
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Sustainability analysis error:', error);
      return { error: 'Sustainability analysis failed' };
    }
  }

  // Generate personalized recommendations based on user preferences
  static async generatePersonalizedRecommendations(userPreferences: any): Promise<{
    greeting: string;
    recommendations: string[];
    quickActions: Array<{ icon: string; text: string; action: string }>;
  }> {
    const prompt = `
    Generate personalized travel recommendations for a user with the following preferences:
    
    User Preferences:
    - Dietary Restrictions: ${userPreferences.dietaryRestrictions?.join(', ') || 'None'}
    - Accommodation: ${userPreferences.accommodationPreference || 'Standard'}
    - Room Features: ${userPreferences.roomFeatures?.join(', ') || 'None'}
    - Desired Amenities: ${userPreferences.desiredAmenities?.join(', ') || 'None'}
    - Mobility Needs: ${userPreferences.mobilityNeeds || 'None'}
    - Activity Level: ${userPreferences.activityLevel || 'Moderate'}
    - Children Details: ${userPreferences.childrenDetails || 'None'}
    - Preferred Activities: ${userPreferences.preferredActivities?.join(', ') || 'None'}
    - Avoided Activities: ${userPreferences.avoidedActivities?.join(', ') || 'None'}
    - Proximity Requirements: ${userPreferences.proximityRequirements?.join(', ') || 'None'}
    - Transport Needs: ${userPreferences.transportNeeds || 'None'}
    - Natural Language Notes: ${userPreferences.naturalLanguagePreferences || 'None'}

    Generate:
    1. A personalized greeting that acknowledges their preferences
    2. 3-5 specific destination recommendations based on their preferences
    3. 4 quick action suggestions tailored to their interests

    Return ONLY valid JSON in this exact format:
    {
      "greeting": "Personalized greeting message",
      "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
      "quickActions": [
        {"icon": "MapPin", "text": "Action text", "action": "Suggested action text"},
        {"icon": "Calendar", "text": "Action text", "action": "Suggested action text"},
        {"icon": "Heart", "text": "Action text", "action": "Suggested action text"},
        {"icon": "DollarSign", "text": "Action text", "action": "Suggested action text"}
      ]
    }

    Rules:
    - Return ONLY the JSON object, no other text
    - All property names must be in double quotes
    - All string values must be in double quotes
    - No trailing commas anywhere
    - Make recommendations specific to India
    - Consider their dietary, accommodation, and activity preferences
    - Make the greeting warm and personalized
    `;

    try {
      const result = await flashModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Personalized recommendations raw response:', text);
      
      const parsed = extractJsonFromResponse(text);
      
      // Validate the response structure
      if (!parsed.greeting || !parsed.recommendations || !parsed.quickActions) {
        throw new Error('Invalid response structure from AI');
      }
      
      return parsed;
    } catch (error) {
      console.error('Error generating personalized recommendations:', error);
      // Return fallback recommendations
      return this.getFallbackRecommendations(userPreferences);
    }
  }

  // Fallback recommendations when AI fails
  static getFallbackRecommendations(userPreferences: any): {
    greeting: string;
    recommendations: string[];
    quickActions: Array<{ icon: string; text: string; action: string }>;
  } {
    const hasDietaryRestrictions = userPreferences.dietaryRestrictions && userPreferences.dietaryRestrictions.length > 0;
    const hasActivityPreferences = userPreferences.preferredActivities && userPreferences.preferredActivities.length > 0;
    const hasAccommodationPrefs = userPreferences.accommodationPreference;
    
    let greeting = "Hi! I'm Ghumakkad, your AI travel assistant for India! 🇮🇳";
    
    if (hasDietaryRestrictions || hasActivityPreferences || hasAccommodationPrefs) {
      greeting = "Welcome back! I see you have some great preferences saved. Let me suggest some amazing destinations tailored just for you! ✨";
    }

    const recommendations = [
      "Explore the royal palaces of Rajasthan for a luxury heritage experience",
      "Discover the serene backwaters of Kerala for a relaxing getaway",
      "Visit the spiritual city of Varanasi for a cultural journey",
      "Experience the hill stations of Himachal Pradesh for adventure",
      "Enjoy the beaches of Goa for a perfect beach vacation"
    ];

    const quickActions = [
      { icon: "MapPin", text: "Find destinations", action: "Show me destinations that match my preferences" },
      { icon: "Calendar", text: "Plan my trip", action: "Help me plan a trip based on my saved preferences" },
      { icon: "Heart", text: "My interests", action: "What activities would I enjoy based on my preferences?" },
      { icon: "DollarSign", text: "Budget planning", action: "Help me plan a budget-friendly trip" }
    ];

    return {
      greeting,
      recommendations,
      quickActions
    };
  }
}
