// Google Cloud AI Agent for Advanced Itinerary Management
import { GoogleGenerativeAI } from '@google/generative-ai';
import { loggingService, createRequestMetadata } from './loggingService';

// Google Cloud AI Configuration
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Initialize different Gemini models for specialized tasks
const geminiPro = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 4096, // Reduced to prevent truncation
  }
});
const geminiFlash = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 4096,
  }
});
const geminiProVision = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro',
  generationConfig: {
    temperature: 0.7, // Higher temperature for more creative and specific responses
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 4096,
  }
});

export interface TravelContext {
  destination: string;
  dates: { start: string; end: string };
  budget: number;
  preferences: any;
  weather: any;
  safety: any;
  culturalContext: any;
  localInsights?: any;
}

export interface ItineraryAgent {
  id: string;
  name: string;
  specialization: string;
  capabilities: string[];
  model: any;
}

export class GoogleCloudAIAgent {
  private agents: Map<string, ItineraryAgent> = new Map();
  private conversationHistory: Map<string, any[]> = new Map();

  constructor() {
    this.initializeAgents();
  }

  private initializeAgents() {
    // Cultural Expert Agent
    this.agents.set('cultural-expert', {
      id: 'cultural-expert',
      name: 'Cultural Intelligence Agent',
      specialization: 'Cultural insights, local customs, and authentic experiences',
      capabilities: [
        'Cultural context analysis',
        'Local customs and etiquette',
        'Authentic experience recommendations',
        'Cultural event timing',
        'Language and communication tips'
      ],
      model: geminiPro
    });

    // Weather & Climate Agent
    this.agents.set('weather-climate', {
      id: 'weather-climate',
      name: 'Weather Intelligence Agent',
      specialization: 'Weather patterns, climate analysis, and activity optimization',
      capabilities: [
        'Real-time weather analysis',
        'Climate pattern prediction',
        'Activity weather optimization',
        'Packing recommendations',
        'Seasonal planning'
      ],
      model: geminiFlash
    });

    // Safety & Security Agent
    this.agents.set('safety-security', {
      id: 'safety-security',
      name: 'Safety Intelligence Agent',
      specialization: 'Travel safety, risk assessment, and emergency planning',
      capabilities: [
        'Real-time safety analysis',
        'Risk assessment and mitigation',
        'Emergency contact information',
        'Travel advisories',
        'Health and medical recommendations'
      ],
      model: geminiPro
    });

    // Budget Optimization Agent
    this.agents.set('budget-optimizer', {
      id: 'budget-optimizer',
      name: 'Budget Optimization Agent',
      specialization: 'Cost analysis, budget optimization, and value recommendations',
      capabilities: [
        'Dynamic pricing analysis',
        'Budget allocation optimization',
        'Cost-saving recommendations',
        'Value-for-money analysis',
        'Currency and payment insights'
      ],
      model: geminiFlash
    });

    // Local Experience Agent
    this.agents.set('local-experience', {
      id: 'local-experience',
      name: 'Local Experience Agent',
      specialization: 'Hidden gems, local recommendations, and authentic experiences',
      capabilities: [
        'Hidden gem discovery',
        'Local insider recommendations',
        'Off-the-beaten-path experiences',
        'Local food and dining',
        'Community events and festivals'
      ],
      model: geminiPro
    });

    // Accessibility Agent
    this.agents.set('accessibility', {
      id: 'accessibility',
      name: 'Accessibility Intelligence Agent',
      specialization: 'Accessibility planning, inclusive travel, and special needs support',
      capabilities: [
        'Accessibility assessment',
        'Inclusive activity recommendations',
        'Special needs accommodation',
        'Mobility assistance planning',
        'Universal design principles'
      ],
      model: geminiPro
    });
  }

  // Main orchestration method
  async generateComprehensiveItinerary(context: TravelContext): Promise<any> {
    const startTime = Date.now();
    const requestId = loggingService.logAIRequest('GoogleCloudAI', 'generateComprehensiveItinerary', {
      destination: context.destination,
      dates: context.dates,
      budget: context.budget,
      preferences: context.preferences
    }, createRequestMetadata());

    try {
      loggingService.info('GoogleCloudAI', 'StartingComprehensiveItinerary', {
        requestId,
        destination: context.destination,
        budget: context.budget
      });

      // Parallel execution of all specialized agents with error handling
      const [
        culturalInsights,
        weatherAnalysis,
        safetyAssessment,
        budgetOptimization,
        localExperiences,
        accessibilityPlan
      ] = await Promise.allSettled([
        this.getCulturalInsights(context),
        this.getWeatherAnalysis(context),
        this.getSafetyAssessment(context),
        this.getBudgetOptimization(context),
        this.getLocalExperiences(context),
        this.getAccessibilityPlan(context)
      ]).then(results => results.map(result => 
        result.status === 'fulfilled' ? result.value : { error: 'Agent unavailable' }
      ));

      loggingService.info('GoogleCloudAI', 'AgentExecutionCompleted', {
        requestId,
        culturalInsights: culturalInsights.error ? 'failed' : 'success',
        weatherAnalysis: weatherAnalysis.error ? 'failed' : 'success',
        safetyAssessment: safetyAssessment.error ? 'failed' : 'success',
        budgetOptimization: budgetOptimization.error ? 'failed' : 'success',
        localExperiences: localExperiences.error ? 'failed' : 'success',
        accessibilityPlan: accessibilityPlan.error ? 'failed' : 'success'
      });

      // Master itinerary generation using all insights
      let masterItinerary;
      try {
        masterItinerary = await this.generateMasterItinerary({
          ...context,
          culturalInsights,
          weatherAnalysis,
          safetyAssessment,
          budgetOptimization,
          localExperiences,
          accessibilityPlan
        });
        
        loggingService.info('GoogleCloudAI', 'MasterItineraryGenerated', {
          requestId,
          itineraryLength: Array.isArray(masterItinerary) ? masterItinerary.length : 1
        });
      } catch (error) {
        loggingService.warn('GoogleCloudAI', 'MasterItineraryFailed', {
          requestId,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        // Use fallback itinerary generation
        const { GeminiService } = await import('./geminiService');
        masterItinerary = GeminiService.generateFallbackItinerary({
          destination: context.destination,
          startDate: context.dates.start,
          endDate: context.dates.end,
          budget: context.budget,
          interests: context.preferences.interests || [],
          dietaryRestrictions: context.preferences.dietaryRestrictions || [],
          accommodationPreference: context.preferences.accommodationPreference || '',
          mobilityNeeds: context.preferences.mobilityNeeds || '',
          childrenDetails: context.preferences.childrenDetails || '',
          activityLevel: context.preferences.activityLevel || '',
          naturalLanguagePreferences: context.preferences.naturalLanguagePreferences || ''
        });
        
        loggingService.info('GoogleCloudAI', 'FallbackItineraryUsed', {
          requestId,
          fallbackSource: 'GeminiService'
        });
      }

      // Sanitize the itinerary to prevent React rendering issues
      const sanitizedItinerary = this.sanitizeItinerary(masterItinerary);

      const result = {
        itinerary: sanitizedItinerary,
        insights: {
          cultural: culturalInsights,
          weather: weatherAnalysis,
          safety: safetyAssessment,
          budget: budgetOptimization,
          local: localExperiences,
          accessibility: accessibilityPlan
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          agentsUsed: Array.from(this.agents.keys()),
          googleCloudAI: true,
          modelVersions: {
            geminiPro: '1.5-pro',
            geminiFlash: '1.5-flash'
          }
        }
      };

      const processingTime = Date.now() - startTime;
      loggingService.logAIResponse(requestId, true, {
        itineraryLength: result.itinerary.length,
        agentsUsed: result.metadata.agentsUsed,
        processingTime
      }, undefined, processingTime);

      return result;
    } catch (error) {
      const processingTime = Date.now() - startTime;
      loggingService.logAIResponse(requestId, false, undefined, error instanceof Error ? error.message : 'Unknown error', processingTime);
      
      loggingService.error('GoogleCloudAI', 'ComprehensiveItineraryFailed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime
      });
      
      throw new Error('Failed to generate comprehensive itinerary with Google Cloud AI');
    }
  }

  // Cultural Intelligence Agent
  async getCulturalInsights(context: TravelContext): Promise<any> {
    const agent = this.agents.get('cultural-expert')!;
    const prompt = `
    As a Cultural Intelligence Agent powered by Google Cloud AI, analyze the cultural context for a trip to ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Budget: $${context.budget}
    - User Preferences: ${JSON.stringify(context.preferences, null, 2)}
    
    Provide comprehensive cultural insights specifically for ${context.destination} including:
    1. Cultural norms and etiquette (specific behaviors, gestures, greetings) in ${context.destination}
    2. Local customs and traditions (festivals, daily practices, social norms) in ${context.destination}
    3. Best times for cultural experiences (specific hours, days, seasons) in ${context.destination}
    4. Language tips and key phrases (exact phrases with pronunciation) for ${context.destination}
    5. Cultural events during travel dates (specific events, locations, times) in ${context.destination}
    6. Dress codes and cultural sensitivities (what to wear where, restrictions) in ${context.destination}
    7. Religious and cultural considerations (temple etiquette, prayer times) in ${context.destination}
    8. Local communication styles (how locals interact, business practices) in ${context.destination}
    9. Specific local insider tips and hidden cultural gems in ${context.destination}
    10. Practical cultural advice for tourists (what to avoid, how to blend in) in ${context.destination}
    
    Be extremely specific about ${context.destination} - mention actual places, events, and cultural practices that exist there.
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Cultural Agent Error:', error);
      return { error: 'Cultural insights unavailable' };
    }
  }

  // Weather Intelligence Agent
  async getWeatherAnalysis(context: TravelContext): Promise<any> {
    const agent = this.agents.get('weather-climate')!;
    const prompt = `
    As a Weather Intelligence Agent powered by Google Cloud AI, provide comprehensive weather analysis for ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Current Weather: ${JSON.stringify(context.weather, null, 2)}
    
    Provide detailed weather intelligence including:
    1. Historical weather patterns for the period
    2. Micro-climate variations within the destination
    3. Weather-optimized activity recommendations
    4. Packing lists based on weather conditions
    5. Alternative indoor activities for bad weather
    6. Best times of day for outdoor activities
    7. Weather-related health considerations
    8. Seasonal event timing based on weather
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Weather Agent Error:', error);
      return { error: 'Weather analysis unavailable' };
    }
  }

  // Safety Intelligence Agent
  async getSafetyAssessment(context: TravelContext): Promise<any> {
    const agent = this.agents.get('safety-security')!;
    const prompt = `
    As a Safety Intelligence Agent powered by Google Cloud AI, conduct a comprehensive safety assessment for ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Current Safety Data: ${JSON.stringify(context.safety, null, 2)}
    
    Provide detailed safety intelligence including:
    1. Real-time safety score and risk assessment
    2. Area-specific safety recommendations
    3. Emergency contact information and procedures
    4. Health and medical considerations
    5. Transportation safety tips
    6. Scam and fraud prevention
    7. Political and social stability assessment
    8. Natural disaster risk evaluation
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Safety Agent Error:', error);
      return { error: 'Safety assessment unavailable' };
    }
  }

  // Budget Optimization Agent
  async getBudgetOptimization(context: TravelContext): Promise<any> {
    const agent = this.agents.get('budget-optimizer')!;
    const prompt = `
    As a Budget Optimization Agent powered by Google Cloud AI, provide comprehensive budget analysis for ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Budget: $${context.budget}
    - Preferences: ${JSON.stringify(context.preferences, null, 2)}
    
    Provide detailed budget optimization including:
    1. Cost breakdown by category (accommodation, food, activities, transport)
    2. Dynamic pricing insights and timing
    3. Money-saving strategies and tips
    4. Value-for-money recommendations
    5. Currency exchange insights
    6. Local payment methods and tips
    7. Budget allocation optimization
    8. Hidden costs and fees to avoid
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Budget Agent Error:', error);
      return { error: 'Budget optimization unavailable' };
    }
  }

  // Local Experience Agent
  async getLocalExperiences(context: TravelContext): Promise<any> {
    const agent = this.agents.get('local-experience')!;
    const prompt = `
    As a Local Experience Agent powered by Google Cloud AI, discover authentic local experiences for ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Preferences: ${JSON.stringify(context.preferences, null, 2)}
    
    Provide comprehensive local experience insights specifically for ${context.destination} including:
    1. Hidden gems and off-the-beaten-path locations in ${context.destination} (exact addresses, best times to visit, why they're special)
    2. Local food and dining recommendations in ${context.destination} (specific restaurants, street food stalls, what to order, costs)
    3. Community events and festivals during travel dates in ${context.destination} (exact dates, locations, how to participate)
    4. Local art, music, and cultural venues in ${context.destination} (specific venues, show times, ticket prices)
    5. Neighborhood-specific recommendations in ${context.destination} (exact areas, walking routes, local highlights)
    6. Local transportation and getting around ${context.destination} (specific bus routes, metro lines, costs, tips)
    7. Insider tips from locals in ${context.destination} (secret spots, local customs, money-saving tips)
    8. Authentic shopping and markets in ${context.destination} (specific markets, best times, bargaining tips, what to buy)
    9. Local nightlife and entertainment in ${context.destination} (specific venues, times, dress codes, costs)
    10. Seasonal activities and experiences in ${context.destination} (what's unique during travel dates)
    
    Be extremely specific about ${context.destination} - mention actual places, restaurants, markets, and experiences that exist there.
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Local Experience Agent Error:', error);
      return { error: 'Local experiences unavailable' };
    }
  }

  // Accessibility Agent
  async getAccessibilityPlan(context: TravelContext): Promise<any> {
    const agent = this.agents.get('accessibility')!;
    const prompt = `
    As an Accessibility Intelligence Agent powered by Google Cloud AI, create an inclusive travel plan for ${context.destination}.
    
    Travel Context:
    - Destination: ${context.destination}
    - Dates: ${context.dates.start} to ${context.dates.end}
    - Accessibility Needs: ${JSON.stringify(context.preferences.mobilityNeeds || 'None', null, 2)}
    - Children Details: ${JSON.stringify(context.preferences.childrenDetails || 'None', null, 2)}
    
    Provide comprehensive accessibility planning including:
    1. Accessibility assessment of the destination
    2. Wheelchair-accessible attractions and venues
    3. Family-friendly activities and facilities
    4. Special needs accommodation options
    5. Transportation accessibility
    6. Medical and emergency accessibility
    7. Inclusive activity recommendations
    8. Universal design principles application
    
    CRITICAL: Return ONLY valid JSON. Follow these rules exactly:
    1. Return ONLY the JSON object, no other text
    2. All property names must be in double quotes
    3. All string values must be in double quotes
    4. No trailing commas anywhere
    5. No markdown formatting or code blocks
    6. No explanatory text before or after the JSON
    
    Generated response should be in json format and properly structured.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      return this.extractJsonFromResponse(response.text());
    } catch (error) {
      console.error('Accessibility Agent Error:', error);
      return { error: 'Accessibility planning unavailable' };
    }
  }

  // Extend itinerary to full duration if AI truncated it
  private extendItinerary(partialItinerary: any[], targetDays: number, context: any): any[] {
    const startDate = new Date(context.dates.start);
    const extendedItinerary = [...partialItinerary];
    
    for (let i = partialItinerary.length; i < targetDays; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const newDay = {
        day: i + 1,
        date: currentDate.toISOString().split('T')[0],
        activities: [
          {
            title: `Day ${i + 1} Exploration in ${context.destination}`,
            time: "09:00",
            description: `Continue exploring ${context.destination} with local attractions and experiences`,
            location: `${context.destination} City Center`,
            duration: "2-3 hours",
            cost: context.budget ? Math.floor(context.budget / targetDays / 3) : 2000,
            bookingRequired: false,
            weatherDependent: false
          },
          {
            title: `Cultural Experience in ${context.destination}`,
            time: "14:00",
            description: `Visit local museums, markets, or cultural sites in ${context.destination}`,
            location: `${context.destination} Cultural District`,
            duration: "2-3 hours",
            cost: context.budget ? Math.floor(context.budget / targetDays / 4) : 1200,
            bookingRequired: false,
            weatherDependent: false
          }
        ],
        meals: [
          {
            time: "12:00",
            restaurant: `Local Restaurant in ${context.destination}`,
            cuisine: "Local Cuisine",
            location: `${context.destination} City Center`,
            cost: 300,
            dietaryFriendly: true
          },
          {
            time: "19:00",
            restaurant: `Evening Dining in ${context.destination}`,
            cuisine: "Regional Specialties",
            location: `${context.destination} Downtown`,
            cost: 500,
            dietaryFriendly: true
          }
        ],
        accommodation: {
          name: `Hotel in ${context.destination}`,
          type: "Hotel",
          location: `${context.destination} City Center`,
          amenities: ["WiFi", "Breakfast", "Air Conditioning"],
          cost: context.budget ? Math.floor(context.budget / targetDays / 2) : 2000
        }
      };
      
      extendedItinerary.push(newDay);
    }
    
    console.log(`✅ Extended itinerary from ${partialItinerary.length} to ${extendedItinerary.length} days`);
    return extendedItinerary;
  }

  // Master Itinerary Generation
  private async generateMasterItinerary(context: any): Promise<any> {
    // Sanitize and summarize the specialized agent insights to prevent JSON malformation and size issues
    const sanitizeInsight = (insight: any, maxLength: number = 1000): string => {
      if (!insight || insight.error) {
        return 'No data available';
      }
      
      let sanitized: string;
      
      // If it's already a string, try to parse and re-stringify it properly
      if (typeof insight === 'string') {
        try {
          const parsed = JSON.parse(insight);
          sanitized = JSON.stringify(parsed, null, 2);
        } catch {
          // If it's not valid JSON, return a safe string representation
          sanitized = insight.replace(/"/g, '\\"').replace(/\n/g, '\\n');
        }
      } else {
        // If it's an object, stringify it properly
        sanitized = JSON.stringify(insight, null, 2);
      }
      
      // Truncate if too long to prevent API payload size issues
      if (sanitized.length > maxLength) {
        sanitized = sanitized.substring(0, maxLength) + '... [truncated]';
      }
      
      return sanitized;
    };

    // Calculate the number of days for the trip
    const startDate = new Date(context.dates.start);
    const endDate = new Date(context.dates.end);
    const numberOfDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    console.log('📅 Itinerary Duration Calculation:');
    console.log('- Start Date:', context.dates.start);
    console.log('- End Date:', context.dates.end);
    console.log('- Number of Days:', numberOfDays);
    
    const prompt = `
    You are a local expert from ${context.destination} with deep insider knowledge of every street, bus route, hidden gem, and local secret. You've lived there for years and know exactly how to get around, where to eat, what to see, and how to experience the city like a local. Create a highly detailed, specific day-by-day itinerary that reads like it was written by someone who grew up there and knows all the shortcuts, best times, and insider tips.

    CRITICAL INSTRUCTIONS:
    - You MUST return ONLY valid JSON in the exact format specified below
    - Do NOT include any markdown formatting, code blocks, or explanatory text
    - Do NOT include any text before or after the JSON
    - Ensure ALL property names are double-quoted
    - Ensure ALL string values are double-quoted
    - Do NOT include trailing commas anywhere
    - Each day must have activities, meals, and accommodation
    - Keep descriptions concise but specific (max 150 characters per description)
    - Focus on 2 activities per day to avoid truncation
    - Use short, specific names for restaurants and hotels
    - Generate EXACTLY ${numberOfDays} days of itinerary (from ${context.dates.start} to ${context.dates.end})

    Key Requirements - Be EXTREMELY SPECIFIC FOR ${context.destination}:
    - Include exact times (e.g., "6:30 AM", not "early morning")
    - Specify exact locations with addresses or landmarks in ${context.destination}
    - Provide specific transportation details (bus numbers, metro lines, walking routes) for ${context.destination}
    - Include exact costs in local currency of ${context.destination}
    - Mention specific restaurants, shops, and venues by name in ${context.destination}
    - Provide practical logistics (what to bring, restrictions, best times to visit) for ${context.destination}
    - Include insider tips and local knowledge specific to ${context.destination}
    - Give step-by-step navigation instructions for ${context.destination}
    - Mention specific cultural practices, dress codes, or requirements for ${context.destination}
    - Include backup options and alternatives for ${context.destination}

    MANDATORY PREFERENCE APPLICATION:
    - ALL meals must be dietary-friendly based on restrictions provided
    - ALL accommodations must match the specified type and include requested amenities
    - ALL activities must match the user's activity level and avoid any avoided activities
    - ALL transportation must align with the user's transport needs
    - ALL locations must consider proximity requirements (hospitals, transport, etc.)
    - ALL activities must be accessible based on mobility needs
    - ALL recommendations must consider children details if provided
    - ALL room features and amenities must match user preferences

    Cultural Insights: ${sanitizeInsight(context.culturalInsights, 200)}
    Weather Analysis: ${sanitizeInsight(context.weatherAnalysis, 200)}
    Safety Assessment: ${sanitizeInsight(context.safetyAssessment, 200)}
    Budget Optimization: ${sanitizeInsight(context.budgetOptimization, 200)}
    Local Experiences: ${sanitizeInsight(context.localExperiences, 200)}
    Accessibility: ${sanitizeInsight(context.accessibilityPlan, 200)}

    CRITICAL USER PREFERENCES TO FOLLOW:
    - Dietary Restrictions: ${context.preferences.dietaryRestrictions?.join(', ') || 'None'}
    - Accommodation Preference: ${context.preferences.accommodationPreference || 'Standard'}
    - Room Features: ${context.preferences.roomFeatures?.join(', ') || 'Standard'}
    - Desired Amenities: ${context.preferences.desiredAmenities?.join(', ') || 'Basic'}
    - Mobility Needs: ${context.preferences.mobilityNeeds || 'None'}
    - Activity Level: ${context.preferences.activityLevel || 'Moderate'}
    - Children Details: ${context.preferences.childrenDetails || 'None'}
    - Transport Needs: ${context.preferences.transportNeeds || 'Standard'}
    - Proximity Requirements: ${context.preferences.proximityRequirements?.join(', ') || 'None'}
    - Preferred Activities: ${context.preferences.preferredActivities?.join(', ') || 'General sightseeing'}
    - Avoided Activities: ${context.preferences.avoidedActivities?.join(', ') || 'None'}
    - Preference Summary: ${context.preferences.preferenceSummary || 'Standard travel preferences'}

    Return ONLY valid JSON format as an array of day objects. You MUST generate EXACTLY ${numberOfDays} days. Each day should have this structure:
    [
      {
        "day": 1,
        "date": "${context.dates.start}",
        "activities": [
          {
            "title": "Specific activity name in ${context.destination}",
            "time": "06:30",
            "description": "Brief description with specific locations and insider tips for ${context.destination}",
            "location": "Exact address or landmark in ${context.destination}",
            "duration": "2.5 hours",
            "cost": 0,
            "bookingRequired": false,
            "weatherDependent": true
          }
        ],
        "meals": [
          {
            "time": "09:30",
            "restaurant": "Specific restaurant name in ${context.destination}",
            "cuisine": "Local cuisine type",
            "location": "Exact address in ${context.destination}",
            "cost": 150,
            "dietaryFriendly": true
          }
        ],
        "accommodation": {
          "name": "Specific hotel name in ${context.destination}",
          "type": "Hotel",
          "location": "Exact location in ${context.destination}",
          "amenities": ["WiFi", "Breakfast"],
          "cost": 2000
        }
      },
      {
        "day": 2,
        "date": "next day date",
        "activities": [...],
        "meals": [...],
        "accommodation": {...}
      }
      // ... continue for all ${numberOfDays} days
    ]
    
    Ensure all property names are double-quoted, all strings use double quotes, and there are no trailing commas. Do not include markdown code blocks or any other formatting.
    
    IMPORTANT: Make each activity description concise but specific for ${context.destination}, like a local expert wrote it. Include:
    - Exact transportation instructions (bus numbers, metro lines, walking directions) for ${context.destination}
    - Specific addresses and landmarks in ${context.destination}
    - Exact costs in local currency of ${context.destination}
    - What to bring, wear, or prepare for ${context.destination}
    - Best times to visit and why in ${context.destination}
    - Local insider tips and hidden gems in ${context.destination}
    - Cultural requirements or restrictions for ${context.destination}
    - Backup plans if weather or other issues arise in ${context.destination}
    
    Generated response should be in json format and properly structured.
    `;

    try {
      console.log('Generating master itinerary with prompt length:', prompt.length);
      
      const result = await geminiPro.generateContent(prompt);
      const response = await result.response;
      const responseText = response.text();
      
      console.log('Master itinerary response length:', responseText.length);
      console.log('Master itinerary response preview:', responseText.substring(0, 200) + '...');
      
      const parsedResponse = this.extractJsonFromResponse(responseText);
      console.log('Parsed master itinerary response:', JSON.stringify(parsedResponse, null, 2));
      
      // Validate that the response is an array
      if (!Array.isArray(parsedResponse)) {
        console.error('❌ Master itinerary response is not an array:', parsedResponse);
        throw new Error('Master itinerary response is not in the expected array format');
      }
      
      // Validate the number of days
      if (parsedResponse.length !== numberOfDays) {
        console.warn(`⚠️ Expected ${numberOfDays} days but got ${parsedResponse.length} days`);
        console.log('📅 This might be due to AI truncation or incomplete generation');
        
        // If we got fewer days than expected, try to extend the itinerary
        if (parsedResponse.length < numberOfDays) {
          console.log('🔧 Attempting to extend itinerary to full duration...');
          const extendedItinerary = this.extendItinerary(parsedResponse, numberOfDays, context);
          return extendedItinerary;
        }
      }
      
      // Validate that each day has the expected structure
      parsedResponse.forEach((day, index) => {
        if (!day.day || !day.date) {
          console.error(`❌ Day ${index + 1} is missing required fields:`, day);
        }
        if (!Array.isArray(day.activities)) {
          console.warn(`⚠️ Day ${index + 1} activities is not an array, converting...`);
          day.activities = [];
        }
        if (!Array.isArray(day.meals)) {
          console.warn(`⚠️ Day ${index + 1} meals is not an array, converting...`);
          day.meals = [];
        }
      });
      
      console.log('✅ Master itinerary response validated successfully');
      return parsedResponse;
    } catch (error) {
      console.error('Master Itinerary Generation Error:', error);
      console.error('Prompt length:', prompt.length);
      console.error('Prompt preview:', prompt.substring(0, 500) + '...');
      
      // Try fallback with simpler prompt
      console.log('🔄 Trying fallback itinerary generation...');
      try {
        const fallbackPrompt = `
        Create a simple day-by-day itinerary for ${context.destination} from ${context.dates.start} to ${context.dates.end}.
        
        Return ONLY valid JSON array format:
        [
          {
            "day": 1,
            "date": "${context.dates.start}",
            "activities": [
              {
                "title": "Activity name in ${context.destination}",
                "time": "09:00",
                "description": "Brief description",
                "location": "Location in ${context.destination}",
                "duration": "2 hours",
                "cost": 0,
                "bookingRequired": false,
                "weatherDependent": false
              }
            ],
            "meals": [
              {
                "time": "12:00",
                "restaurant": "Restaurant in ${context.destination}",
                "cuisine": "Local cuisine",
                "location": "Location in ${context.destination}",
                "cost": 500,
                "dietaryFriendly": true
              }
            ],
            "accommodation": {
              "name": "Hotel in ${context.destination}",
              "type": "Hotel",
              "location": "Location in ${context.destination}",
              "amenities": ["WiFi", "Breakfast"],
              "cost": 2000
            }
          }
        ]
        
        Generated response should be in json format and properly structured.
        `;
        
        const fallbackResult = await geminiPro.generateContent(fallbackPrompt);
        const fallbackResponse = await fallbackResult.response;
        const fallbackText = fallbackResponse.text();
        
        console.log('Fallback response length:', fallbackText.length);
        const fallbackParsed = this.extractJsonFromResponse(fallbackText);
        
        if (Array.isArray(fallbackParsed)) {
          console.log('✅ Fallback itinerary generated successfully');
          return fallbackParsed;
        } else {
          throw new Error('Fallback also failed');
        }
      } catch (fallbackError) {
        console.error('Fallback generation also failed:', fallbackError);
        throw error; // Throw original error
      }
    }
  }

  // Agent conversation management
  async chatWithAgent(agentId: string, message: string, context: TravelContext): Promise<string> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    const conversationKey = `${agentId}_${context.destination}`;
    const history = this.conversationHistory.get(conversationKey) || [];
    
    const prompt = `
    You are ${agent.name}, a ${agent.specialization} agent powered by Google Cloud AI.
    
    Travel Context: ${JSON.stringify(context, null, 2)}
    Conversation History: ${JSON.stringify(history, null, 2)}
    User Message: ${message}
    
    Respond as the specialized agent with expert knowledge in your field.
    `;

    try {
      const result = await agent.model.generateContent(prompt);
      const response = await result.response;
      const reply = response.text();
      
      // Update conversation history
      history.push({ role: 'user', message });
      history.push({ role: 'assistant', message: reply });
      this.conversationHistory.set(conversationKey, history);
      
      return reply;
    } catch (error) {
      console.error(`Agent ${agentId} Chat Error:`, error);
      throw error;
    }
  }

  // Get available agents
  getAvailableAgents(): ItineraryAgent[] {
    return Array.from(this.agents.values());
  }

  // Get agent capabilities
  getAgentCapabilities(agentId: string): string[] {
    const agent = this.agents.get(agentId);
    return agent ? agent.capabilities : [];
  }

  // Sanitize itinerary to prevent React rendering issues
  private sanitizeItinerary(itinerary: any[]): any[] {
    if (!Array.isArray(itinerary)) {
      console.warn('⚠️ Itinerary is not an array, converting...');
      itinerary = [itinerary];
    }

    return itinerary.map((day, dayIndex) => {
      const sanitizedDay = { ...day };
      
      // Ensure day has required properties
      sanitizedDay.day = dayIndex + 1;
      sanitizedDay.date = sanitizedDay.date || new Date().toISOString().split('T')[0];
      
      // Sanitize activities
      if (sanitizedDay.activities && Array.isArray(sanitizedDay.activities)) {
        sanitizedDay.activities = sanitizedDay.activities.map((activity: any) => ({
          time: this.sanitizeValue(activity.time, '09:00'),
          title: this.sanitizeValue(activity.title, 'Activity'),
          description: this.sanitizeValue(activity.description, 'Description'),
          location: this.sanitizeValue(activity.location, 'Location'),
          duration: this.sanitizeValue(activity.duration, '2 hours'),
          cost: this.sanitizeValue(activity.cost, 0),
          bookingRequired: Boolean(activity.bookingRequired),
          weatherDependent: Boolean(activity.weatherDependent)
        }));
      } else {
        sanitizedDay.activities = [];
      }
      
      // Sanitize meals
      if (sanitizedDay.meals && Array.isArray(sanitizedDay.meals)) {
        sanitizedDay.meals = sanitizedDay.meals.map((meal: any) => ({
          time: this.sanitizeValue(meal.time, '12:00'),
          restaurant: this.sanitizeValue(meal.restaurant, 'Restaurant'),
          cuisine: this.sanitizeValue(meal.cuisine, 'Local Cuisine'),
          location: this.sanitizeValue(meal.location, 'Location'),
          cost: this.sanitizeValue(meal.cost, 0),
          dietaryFriendly: Boolean(meal.dietaryFriendly)
        }));
      } else {
        sanitizedDay.meals = [];
      }
      
      // Sanitize accommodation
      if (sanitizedDay.accommodation) {
        sanitizedDay.accommodation = {
          name: this.sanitizeValue(sanitizedDay.accommodation.name, 'Hotel'),
          type: this.sanitizeValue(sanitizedDay.accommodation.type, 'Hotel'),
          location: this.sanitizeValue(sanitizedDay.accommodation.location, 'Location'),
          amenities: Array.isArray(sanitizedDay.accommodation.amenities) 
            ? sanitizedDay.accommodation.amenities.map((amenity: any) => this.sanitizeValue(amenity, 'Amenity'))
            : ['WiFi', 'Breakfast'],
          cost: this.sanitizeValue(sanitizedDay.accommodation.cost, 0)
        };
      } else {
        sanitizedDay.accommodation = {
          name: 'Hotel',
          type: 'Hotel',
          location: 'Location',
          amenities: ['WiFi', 'Breakfast'],
          cost: 0
        };
      }
      
      return sanitizedDay;
    });
  }

  // Helper method to extract JSON from markdown-formatted responses
  private extractJsonFromResponse(text: string): any {
    try {
      // First try to parse as direct JSON
      return JSON.parse(text);
    } catch {
      try {
        // Try to extract JSON from markdown code blocks
        const jsonMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[1]);
        }
        
        // Try to extract JSON object from markdown code blocks
        const jsonObjectMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        if (jsonObjectMatch) {
          return JSON.parse(jsonObjectMatch[1]);
        }
        
        // Try to extract JSON array from markdown code blocks (more flexible)
        const jsonArrayMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?)\s*```/);
        if (jsonArrayMatch) {
          return JSON.parse(jsonArrayMatch[1]);
        }
        
        // Try to extract JSON array from markdown code blocks (even more flexible - handle incomplete responses)
        const jsonArrayMatch2 = text.match(/```(?:json)?\s*(\[[\s\S]*)/);
        if (jsonArrayMatch2) {
          let jsonString = jsonArrayMatch2[1];
          // Try to complete the JSON if it's truncated
          if (!jsonString.endsWith(']')) {
            // Find the last complete object and close the array
            const lastCompleteObject = jsonString.lastIndexOf('}');
            if (lastCompleteObject > 0) {
              jsonString = jsonString.substring(0, lastCompleteObject + 1) + ']';
            } else {
              // If no complete object found, try to find the last complete property
              const lastCompleteProperty = jsonString.lastIndexOf('"');
              if (lastCompleteProperty > 0) {
                // Find the last complete property and close the object
                const lastCompletePropertyEnd = jsonString.lastIndexOf('"', lastCompleteProperty - 1);
                if (lastCompletePropertyEnd > 0) {
                  jsonString = jsonString.substring(0, lastCompletePropertyEnd + 1) + '}]';
                }
              }
            }
          }
          return JSON.parse(jsonString);
        }
        
        // Try to find JSON array in the text
        const jsonArrayMatch3 = text.match(/\[[\s\S]*\]/);
        if (jsonArrayMatch3) {
          return JSON.parse(jsonArrayMatch3[0]);
        }
        
        // Try to find JSON object in the text
        const jsonObjectMatch2 = text.match(/\{[\s\S]*\}/);
        if (jsonObjectMatch2) {
          return JSON.parse(jsonObjectMatch2[0]);
        }
        
        // If no JSON found, return a structured response
        return {
          response: text,
          source: 'Google Cloud AI Agent',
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
            // Fix unterminated strings by adding closing quotes
            .replace(/"([^"]*)$/g, '"$1"')
            // Fix incomplete JSON by adding closing brackets
            .replace(/([^}\]])\s*$/, '$1}]');
          
          // Try to find and parse the fixed JSON array first
          const jsonArrayMatch = fixedText.match(/\[[\s\S]*\]/);
          if (jsonArrayMatch) {
            return JSON.parse(jsonArrayMatch[0]);
          }
          
          // Try to find and parse the fixed JSON object
          const jsonObjectMatch3 = fixedText.match(/\{[\s\S]*\}/);
          if (jsonObjectMatch3) {
            return JSON.parse(jsonObjectMatch3[0]);
          }
        } catch (fixError) {
          console.warn('Failed to fix JSON:', fixError);
        }
        
        return {
          response: text,
          source: 'Google Cloud AI Agent',
          timestamp: new Date().toISOString(),
          error: 'Failed to parse JSON response'
        };
      }
    }
  }

  // Helper method to sanitize values and prevent object rendering
  private sanitizeValue(value: any, defaultValue: any): any {
    if (value === null || value === undefined) {
      return defaultValue;
    }
    
    if (typeof value === 'object' && value !== null) {
      // If it's an object with min/max properties, extract a meaningful value
      if (value.min !== undefined && value.max !== undefined) {
        return `${value.min}-${value.max}`;
      }
      // If it's any other object, stringify it
      return JSON.stringify(value);
    }
    
    return value;
  }
}

// Export singleton instance
export const googleCloudAIAgent = new GoogleCloudAIAgent();
