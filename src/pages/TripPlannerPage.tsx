import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Calendar, 
  DollarSign, 
  Wand2, 
  Plane, 
  Cloud, 
  Shield, 
  Camera,
  Loader2,
  CheckCircle,
  AlertCircle,
  Search,
  Calculator
} from 'lucide-react';
import toast from 'react-hot-toast';
import { tripPlans, userPreferences } from '../database/database';
import { GeminiService, TripPreferences } from '../services/geminiService';
import { UserPreferences } from '../services/storageService';
import { googleCloudAIAgent } from '../services/googleCloudAIAgent';
import { DestinationDiscovery } from '../components/DestinationDiscovery';
import { DestinationDataService, DestinationStatus } from '../services/destinationDataService';
import { loggingService, createRequestMetadata } from '../services/loggingService';

interface TripForm {
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  interests: string[];
  additionalNotes: string;
}

const popularDestinations = [
  'Mumbai, Maharashtra', 'Delhi, India', 'Bangalore, Karnataka', 'Goa, India', 'Kerala, India',
  'Rajasthan, India', 'Himachal Pradesh, India', 'Kashmir, India', 'Pondicherry, India', 'Kolkata, West Bengal',
  'Chennai, Tamil Nadu', 'Hyderabad, Telangana', 'Pune, Maharashtra', 'Jaipur, Rajasthan', 'Udaipur, Rajasthan',
  'Agra, Uttar Pradesh', 'Varanasi, Uttar Pradesh', 'Rishikesh, Uttarakhand', 'Manali, Himachal Pradesh', 'Shimla, Himachal Pradesh'
];

const interestOptions = [
  'Sightseeing', 'Museums', 'Beaches', 'Trekking', 'Adventure sports', 'Wildlife safaris', 
  'Shopping', 'Nightlife', 'Food tours', 'Cultural events', 'Spiritual tourism', 
  'Relaxation', 'Photography', 'Wildlife watching', 'Historical sites',
  'Art galleries', 'Music festivals', 'Ayurveda & wellness', 'Spa & wellness',
  'Temple visits', 'Festival celebrations', 'Local handicrafts', 'Street food tours'
];

export const TripPlannerPage: React.FC = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [userPrefs, setUserPrefs] = useState<UserPreferences | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [showDestinationDiscovery, setShowDestinationDiscovery] = useState(false);
  const [destinationData, setDestinationData] = useState<Record<string, DestinationStatus>>({});
  const [loadingDestinationData, setLoadingDestinationData] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<TripForm>({
    defaultValues: {
      destination: '',
      startDate: '',
      endDate: '',
      budget: 0,
      interests: [],
      additionalNotes: ''
    }
  });

  const watchedValues = watch();

  // Initialize user ID on component mount
  useEffect(() => {
    const getUserId = () => {
      let userId = localStorage.getItem('travelsome_user_id');
      if (!userId) {
        userId = 'user_' + Date.now();
        localStorage.setItem('travelsome_user_id', userId);
      }
      return userId;
    };
    
    setUserId(getUserId());
  }, []);

  const handleDestinationSelected = (destination: string) => {
    setValue('destination', destination);
    setShowDestinationDiscovery(false);
    toast.success(`Selected destination: ${destination}`);
  };

  const handleSkipDiscovery = () => {
    setShowDestinationDiscovery(false);
  };

  // Comprehensive AI agent testing function
  const testAIAgent = async () => {
    try {
      console.log('🧪 ===== COMPREHENSIVE AI AGENT TEST =====');
      
      // Test 1: Basic Agent Response
      console.log('📋 Test 1: Basic Agent Response');
      const testResult = await googleCloudAIAgent.generateComprehensiveItinerary({
        destination: 'Mumbai, Maharashtra',
        dates: { start: '2024-01-15', end: '2024-01-18' },
        budget: 50000,
        preferences: { 
          interests: ['sightseeing', 'food'],
          dietaryRestrictions: ['vegetarian'],
          accommodationPreference: 'hotel',
          activityLevel: 'moderate'
        },
        weather: { temperature: 28, condition: 'Pleasant' },
        safety: { level: 'safe', score: 8 },
        culturalContext: {},
        localInsights: {}
      });
      
      console.log('✅ Test 1 Result:', testResult);
      
      // Test 2: Individual Agent Testing
      console.log('📋 Test 2: Individual Agent Testing');
      
      // Test Cultural Agent
      try {
        const culturalTest = await googleCloudAIAgent.getCulturalInsights({
          destination: 'Rajasthan, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 50000,
          preferences: { interests: ['culture', 'heritage'] },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Cultural Agent:', culturalTest);
      } catch (error) {
        console.error('❌ Cultural Agent failed:', error);
      }
      
      // Test Weather Agent
      try {
        const weatherTest = await googleCloudAIAgent.getWeatherAnalysis({
          destination: 'Goa, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 50000,
          preferences: { interests: ['beach', 'relaxation'] },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Weather Agent:', weatherTest);
      } catch (error) {
        console.error('❌ Weather Agent failed:', error);
      }
      
      // Test Safety Agent
      try {
        const safetyTest = await googleCloudAIAgent.getSafetyAssessment({
          destination: 'Kashmir, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 50000,
          preferences: { interests: ['adventure', 'nature'] },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Safety Agent:', safetyTest);
      } catch (error) {
        console.error('❌ Safety Agent failed:', error);
      }
      
      // Test Budget Agent
      try {
        const budgetTest = await googleCloudAIAgent.getBudgetOptimization({
          destination: 'Kerala, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 30000,
          preferences: { interests: ['nature', 'wellness'] },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Budget Agent:', budgetTest);
      } catch (error) {
        console.error('❌ Budget Agent failed:', error);
      }
      
      // Test Local Experiences Agent
      try {
        const localTest = await googleCloudAIAgent.getLocalExperiences({
          destination: 'Tamil Nadu, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 50000,
          preferences: { interests: ['temples', 'culture'] },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Local Experiences Agent:', localTest);
      } catch (error) {
        console.error('❌ Local Experiences Agent failed:', error);
      }
      
      // Test Accessibility Agent
      try {
        const accessibilityTest = await googleCloudAIAgent.getAccessibilityPlan({
          destination: 'Delhi, India',
          dates: { start: '2024-01-15', end: '2024-01-18' },
          budget: 50000,
          preferences: { 
            interests: ['sightseeing', 'history'],
            mobilityNeeds: 'wheelchair accessible'
          },
          weather: {},
          safety: {},
          culturalContext: {},
          localInsights: {}
        });
        console.log('✅ Accessibility Agent:', accessibilityTest);
      } catch (error) {
        console.error('❌ Accessibility Agent failed:', error);
      }
      
      console.log('🎉 ===== AI AGENT TEST COMPLETED =====');
      toast.success('AI Agent test completed! Check console for results.');
      return true;
    } catch (error) {
      console.error('❌ ===== AI AGENT TEST FAILED =====');
      console.error('Error:', error);
      toast.error('AI Agent test failed! Check console for details.');
      return false;
    }
  };

  useEffect(() => {
    // Check for discover parameter in URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('discover') === 'true') {
      setShowDestinationDiscovery(true);
    }

    // Load user preferences
    const loadPreferences = async () => {
      try {
        const prefs = await userPreferences.get(userId);
        if (prefs) {
          setUserPrefs(prefs);
          // Pre-populate interests from preferences
          if (prefs.preferredActivities) {
            try {
              const activities = prefs.preferredActivities;
              setValue('interests', activities);
            } catch (e) {
              console.error('Error parsing preferred activities:', e);
            }
          }
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    };

    // Load destination data
    const loadDestinationData = async () => {
      setLoadingDestinationData(true);
      try {
        const data = await DestinationDataService.getMultipleDestinationStatuses(popularDestinations);
        setDestinationData(data);
      } catch (error) {
        console.error('Error loading destination data:', error);
      } finally {
        setLoadingDestinationData(false);
      }
    };

    loadPreferences();
    loadDestinationData();
  }, [userId, setValue]);

  const handleInterestToggle = (interest: string) => {
    const currentInterests = watchedValues.interests || [];
    const newInterests = currentInterests.includes(interest)
      ? currentInterests.filter(item => item !== interest)
      : [...currentInterests, interest];
    setValue('interests', newInterests);
  };

  // Helper function to generate a comprehensive preference summary for AI
  const generatePreferenceSummary = (userPrefs: UserPreferences | null, interests: string[], additionalNotes: string): string => {
    const summaryParts = [];
    
    if (userPrefs?.dietaryRestrictions && userPrefs.dietaryRestrictions.length > 0) {
      summaryParts.push(`Dietary: ${userPrefs.dietaryRestrictions.join(', ')}`);
    }
    
    if (userPrefs?.accommodationPreference) {
      summaryParts.push(`Accommodation: ${userPrefs.accommodationPreference}`);
    }
    
    if (userPrefs?.mobilityNeeds) {
      summaryParts.push(`Accessibility: ${userPrefs.mobilityNeeds}`);
    }
    
    if (userPrefs?.activityLevel) {
      summaryParts.push(`Activity Level: ${userPrefs.activityLevel}`);
    }
    
    if (userPrefs?.childrenDetails) {
      summaryParts.push(`Children: ${userPrefs.childrenDetails}`);
    }
    
    if (userPrefs?.transportNeeds) {
      summaryParts.push(`Transport: ${userPrefs.transportNeeds}`);
    }
    
    if (interests.length > 0) {
      summaryParts.push(`Interests: ${interests.join(', ')}`);
    }
    
    if (userPrefs?.avoidedActivities && userPrefs.avoidedActivities.length > 0) {
      summaryParts.push(`Avoid: ${userPrefs.avoidedActivities.join(', ')}`);
    }
    
    if (additionalNotes) {
      summaryParts.push(`Notes: ${additionalNotes}`);
    }
    
    return summaryParts.join(' | ');
  };

  const generateItinerary = async (data: TripForm) => {
    setIsGenerating(true);
    setGenerationStep('Analyzing your preferences...');

    try {
      // Step 1: Get weather data
      setGenerationStep('Checking weather conditions...');
      const weatherData = await GeminiService.getWeatherData(data.destination, data.startDate);

      // Step 2: Get safety data
      setGenerationStep('Analyzing safety information...');
      const safetyData = await GeminiService.getSafetyData(data.destination);

      // Step 3: Skip social content (removed for performance)
      setGenerationStep('Preparing itinerary generation...');
      const socialContent = null;

      // Step 4: Generate comprehensive itinerary using Google Cloud AI Agent
      setGenerationStep('Creating your personalized itinerary with Google Cloud AI...');
      const tripPreferences: TripPreferences = {
        destination: data.destination,
        startDate: data.startDate,
        endDate: data.endDate,
        budget: data.budget,
        interests: data.interests,
        dietaryRestrictions: userPrefs?.dietaryRestrictions || [],
        accommodationPreference: userPrefs?.accommodationPreference || '',
        mobilityNeeds: userPrefs?.mobilityNeeds || '',
        childrenDetails: userPrefs?.childrenDetails || '',
        activityLevel: userPrefs?.activityLevel || '',
        naturalLanguagePreferences: data.additionalNotes
      };

      // Enhanced user preferences object with all available preferences
      const enhancedUserPrefs = {
        ...userPrefs,
        // Include all preference categories
        roomFeatures: userPrefs?.roomFeatures || [],
        desiredAmenities: userPrefs?.desiredAmenities || [],
        proximityRequirements: userPrefs?.proximityRequirements || [],
        transportNeeds: userPrefs?.transportNeeds || '',
        avoidedActivities: userPrefs?.avoidedActivities || [],
        // Add preference summary for better AI understanding
        preferenceSummary: generatePreferenceSummary(userPrefs, data.interests, data.additionalNotes)
      };

      // Use Google Cloud AI Agent for comprehensive itinerary generation
      let comprehensiveResult;
      try {
        const requestPayload = {
          destination: data.destination,
          dates: { start: data.startDate, end: data.endDate },
          budget: data.budget || 0,
          preferences: enhancedUserPrefs,
          weather: weatherData,
          safety: safetyData,
          culturalContext: {}
        };
        
        loggingService.info('TripPlanner', 'CallingGoogleCloudAI', {
          destination: data.destination,
          budget: data.budget,
          hasPreferences: !!userPrefs,
          hasWeatherData: !!weatherData,
          hasSafetyData: !!safetyData
        }, createRequestMetadata());
        
        comprehensiveResult = await googleCloudAIAgent.generateComprehensiveItinerary(requestPayload);
        
        loggingService.info('TripPlanner', 'GoogleCloudAIResponseReceived', {
          hasItinerary: !!(comprehensiveResult?.itinerary),
          itineraryLength: comprehensiveResult?.itinerary?.length || 0,
          hasInsights: !!(comprehensiveResult?.insights),
          hasMetadata: !!(comprehensiveResult?.metadata)
        }, createRequestMetadata());
      } catch (error) {
        loggingService.error('TripPlanner', 'GoogleCloudAIFailed', {
          error: error instanceof Error ? error.message : 'Unknown error',
          destination: data.destination
        }, createRequestMetadata());
        
        // No fallback - user must get real AI responses
        throw new Error('AI Agent failed to generate itinerary. Please try again or contact support.');
      }

      const itinerary = comprehensiveResult.itinerary;

      // Step 5: Save trip plan
      setGenerationStep('Saving your trip plan...');
      const itineraryNumber = tripPlans.generateItineraryNumber();
      const tripData = {
        destination: data.destination,
        startDate: data.startDate,
        endDate: data.endDate,
        budget: data.budget,
        interests: data.interests,
        itinerary,
        weather: weatherData,
        safety: safetyData,
        aiInsights: comprehensiveResult.insights,
        metadata: comprehensiveResult.metadata,
        saved: false, // New itineraries start as unsaved
        itineraryNumber: itineraryNumber
      };

      console.log('💾 Saving trip data with itinerary:', JSON.stringify(tripData.itinerary, null, 2));
      console.log('💾 Using user ID:', userId);
      const result = await tripPlans.save(userId, tripData);
      
      console.log('💾 Trip plan saved successfully:', result);
      console.log('💾 Saved itinerary type:', typeof tripData.itinerary);
      console.log('💾 Saved itinerary length:', Array.isArray(tripData.itinerary) ? tripData.itinerary.length : 'Not an array');
      toast.success('🎉 Trip plan generated successfully! Redirecting to your itinerary...');
      
      // Small delay to show the success message
      setTimeout(() => {
        navigate(`/itinerary/${result.lastInsertRowid}`);
      }, 1000);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          toast.error('API configuration error. Please check your Google Cloud AI setup.');
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          toast.error('Network error. Please check your internet connection and try again.');
        } else if (error.message.includes('quota') || error.message.includes('limit')) {
          toast.error('API quota exceeded. Please try again later.');
        } else {
          toast.error('Failed to generate itinerary. Please try again or contact support.');
        }
      } else {
        toast.error('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const onSubmit = (data: TripForm) => {
    console.log('📝 Form submitted with data:', data);
    
    if (!data.destination) {
      toast.error('Please select a destination');
      return;
    }
    if (!data.startDate || !data.endDate) {
      toast.error('Please select travel dates');
      return;
    }
    if (new Date(data.startDate) >= new Date(data.endDate)) {
      toast.error('End date must be after start date');
      return;
    }
    if (data.interests.length === 0) {
      toast.error('Please select at least one interest');
      return;
    }

    console.log('✅ Form validation passed, starting itinerary generation...');
    generateItinerary(data);
  };

  // Show destination discovery if user wants to discover destinations
  if (showDestinationDiscovery) {
    return (
      <DestinationDiscovery
        onDestinationSelected={handleDestinationSelected}
        onSkip={handleSkipDiscovery}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Plan Your Trip</h1>
          <p className="text-gray-600">Let AI create the perfect itinerary for your next adventure</p>
        </div>

        {/* Generation Progress */}
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-primary-50 border-primary-200"
          >
            <div className="card-body text-center">
              <div className="flex items-center justify-center mb-4">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
              </div>
              <h3 className="text-lg font-semibold text-primary-700 mb-2">Generating Your Itinerary</h3>
              <p className="text-primary-600">{generationStep}</p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Destination */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <MapPin className="w-6 h-6 text-primary-500" />
                <span>Destination</span>
              </h2>
            </div>
            <div className="card-body space-y-4">
              <div>
                <div className="flex space-x-2">
                  <input
                    {...register('destination', { required: true })}
                    placeholder="Where would you like to go?"
                    className="form-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDestinationDiscovery(true)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Discover</span>
                  </button>
                </div>
                {errors.destination && (
                  <p className="text-red-500 text-sm mt-1">Destination is required</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Not sure where to go? Click "Discover" to get personalized recommendations!
                </p>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-700">Popular Destinations</p>
                  {loadingDestinationData && (
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading weather & safety data...</span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {popularDestinations.map((dest) => {
                    const data = destinationData[dest];
                    return (
                      <button
                        key={dest}
                        type="button"
                        onClick={() => setValue('destination', dest)}
                        className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 relative ${
                          watchedValues.destination === dest
                            ? 'bg-primary-100 border-primary-500 text-primary-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-primary-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate">{dest}</span>
                          {data && (
                            <div className="flex items-center space-x-1 ml-2">
                              {/* Weather Icon with Detailed Tooltip */}
                              <div className="relative group">
                                <span className="text-lg cursor-help">
                                  {data.weather.icon}
                                </span>
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                                  <div className="font-semibold">Weather Details</div>
                                  <div>Condition: {data.weather.condition}</div>
                                  <div>Temperature: {data.weather.temperature}°C</div>
                                  <div>Mood: {data.weather.mood}</div>
                                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                </div>
                              </div>
                              
                              {/* Safety Icon with Detailed Tooltip */}
                              <div className="relative group">
                                <span 
                                  className={`text-sm cursor-help ${DestinationDataService.getSafetyColor(data.safety.level)}`}
                                >
                                  {DestinationDataService.getSafetyIcon(data.safety.level)}
                                </span>
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                                  <div className="font-semibold">Safety Status</div>
                                  <div>Level: {data.safety.level.toUpperCase()}</div>
                                  <div>Score: {data.safety.score}/10</div>
                                  {data.safety.issues.length > 0 && (
                                    <div className="mt-1">
                                      <div className="font-semibold">Issues:</div>
                                      {data.safety.issues.map((issue, idx) => (
                                        <div key={idx}>• {issue}</div>
                                      ))}
                                    </div>
                                  )}
                                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Red Warning Badge with Detailed Tooltip */}
                        {data && data.safety.issues.length > 0 && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center group cursor-help">
                            <span className="text-white text-xs">!</span>
                            <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-red-600 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                              <div className="font-semibold">⚠️ Safety Warning</div>
                              <div className="mt-1">
                                {data.safety.issues.map((issue, idx) => (
                                  <div key={idx}>• {issue}</div>
                                ))}
                              </div>
                              <div className="absolute top-full right-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-red-600"></div>
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {Object.keys(destinationData).length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span>☀️ Weather</span>
                      <span>🟢 Safe</span>
                      <span>🟡 Caution</span>
                      <span>🟠 Warning</span>
                      <span>🔴 Danger</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Travel Dates */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Calendar className="w-6 h-6 text-primary-500" />
                <span>Travel Dates</span>
              </h2>
            </div>
            <div className="card-body">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    {...register('startDate', { required: true })}
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="form-input"
                  />
                  {errors.startDate && (
                    <p className="text-red-500 text-sm mt-1">Start date is required</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    {...register('endDate', { required: true })}
                    type="date"
                    min={watchedValues.startDate || new Date().toISOString().split('T')[0]}
                    className="form-input"
                  />
                  {errors.endDate && (
                    <p className="text-red-500 text-sm mt-1">End date is required</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <DollarSign className="w-6 h-6 text-primary-500" />
                <span>Budget (Optional)</span>
              </h2>
            </div>
            <div className="card-body">
              <div className="max-w-md">
                <input
                  {...register('budget', { valueAsNumber: true })}
                  type="number"
                  placeholder="Enter your budget in INR"
                  min="0"
                  step="100"
                  className="form-input"
                />
                <p className="text-sm text-gray-500 mt-1">Leave empty for flexible budget</p>
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Wand2 className="w-6 h-6 text-primary-500" />
                <span>Interests & Activities</span>
              </h2>
              <p className="text-gray-600 mt-1">Select what you'd like to do on your trip</p>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {interestOptions.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => handleInterestToggle(interest)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 ${
                      (watchedValues.interests || []).includes(interest)
                        ? 'bg-primary-100 border-primary-500 text-primary-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-primary-300'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
              {errors.interests && (
                <p className="text-red-500 text-sm mt-2">Please select at least one interest</p>
              )}
            </div>
          </div>

          {/* Additional Notes */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold">Additional Notes</h2>
              <p className="text-gray-600 mt-1">Any specific requirements or preferences?</p>
            </div>
            <div className="card-body">
              <textarea
                {...register('additionalNotes')}
                placeholder="e.g., I'm celebrating my anniversary, prefer morning activities, want to avoid crowded places..."
                className="form-textarea h-24"
              />
            </div>
          </div>

          {/* AI Features Preview */}
          <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
            <div className="card-header">
              <h2 className="text-xl font-semibold text-primary-700">AI-Powered Features</h2>
              <p className="text-primary-600">Your itinerary will include:</p>
            </div>
            <div className="card-body">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Cloud className="w-5 h-5 text-cyan-500" />
                  <span className="text-sm">Weather-aware recommendations</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-green-500" />
                  <span className="text-sm">Safety analysis & advisories</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Camera className="w-5 h-5 text-purple-500" />
                  <span className="text-sm">Social media insights</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Wand2 className="w-5 h-5 text-primary-500" />
                  <span className="text-sm">Personalized suggestions</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center space-x-4">
            {/* Test AI Agent Button - Remove in production */}
            <button
              type="button"
              onClick={testAIAgent}
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
            >
              🧪 Test AI Agent
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/expenses')}
              className="flex items-center space-x-2 px-4 py-2 text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <Calculator className="w-4 h-4" />
              <span>Track Expenses</span>
            </button>
            
            <button
              type="submit"
              disabled={isGenerating}
              className="btn-primary flex items-center space-x-2 text-lg px-8 py-4"
            >
              {isGenerating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Plane className="w-5 h-5" />
              )}
              <span>{isGenerating ? 'Generating...' : 'Generate My Itinerary'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
