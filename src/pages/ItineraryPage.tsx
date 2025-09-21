import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Cloud, 
  Shield, 
  Camera, 
  Download,
  Share2,
  Edit,
  ArrowLeft,
  Star,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Bug,
  ChevronDown,
  ChevronUp,
  Users,
  Heart,
  Zap,
  Award,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ItineraryItem, WeatherData, SafetyData } from '../services/geminiService';
import { TripPlan } from '../services/storageService';
import { DebugModal } from '../components/DebugModal';
import { CompactHashtagLink } from '../components/HashtagLink';
import { tripPlans } from '../database/database';

// Generate additional activities and meals with metadata
const generateAdditionalActivities = (destination: string, day: number) => {
  const baseActivities = [
    {
      title: "Local Market Exploration",
      time: "10:00",
      description: "Visit the bustling local markets to experience authentic culture and shop for souvenirs",
      location: "Local Markets, " + destination,
      duration: "2-3 hours",
      cost: 300,
      bookingRequired: false,
      weatherDependent: false,
      metadata: {
        bestTimeToVisit: "Morning (9 AM - 12 PM)",
        crowdLevel: "Moderate",
        difficulty: "Easy",
        rating: 4.2,
        category: "Shopping & Culture",
        tips: "Bargain for better prices, carry cash"
      }
    },
    {
      title: "Cultural Heritage Walk",
      time: "14:00",
      description: "Guided walking tour through historical neighborhoods and architectural landmarks",
      location: "Heritage District, " + destination,
      duration: "2.5 hours",
      cost: 500,
      bookingRequired: true,
      weatherDependent: true,
      metadata: {
        bestTimeToVisit: "Afternoon (2 PM - 5 PM)",
        crowdLevel: "Low",
        difficulty: "Moderate",
        rating: 4.5,
        category: "History & Culture",
        tips: "Wear comfortable walking shoes, bring water"
      }
    },
    {
      title: "Sunset Photography Session",
      time: "17:30",
      description: "Capture stunning sunset views from the best photography spots in the city",
      location: "Scenic Viewpoints, " + destination,
      duration: "1.5 hours",
      cost: 200,
      bookingRequired: false,
      weatherDependent: true,
      metadata: {
        bestTimeToVisit: "Evening (5:30 PM - 7 PM)",
        crowdLevel: "High",
        difficulty: "Easy",
        rating: 4.7,
        category: "Photography & Nature",
        tips: "Bring camera, arrive early for best spots"
      }
    },
    {
      title: "Street Food Adventure",
      time: "19:30",
      description: "Explore local street food scene with a food expert guide",
      location: "Food Streets, " + destination,
      duration: "2 hours",
      cost: 400,
      bookingRequired: true,
      weatherDependent: false,
      metadata: {
        bestTimeToVisit: "Evening (7 PM - 9 PM)",
        crowdLevel: "High",
        difficulty: "Easy",
        rating: 4.6,
        category: "Food & Culture",
        tips: "Come hungry, try local specialties"
      }
    }
  ];

  return baseActivities;
};

const generateAdditionalMeals = (destination: string, day: number) => {
  const baseMeals = [
    {
      time: "08:00",
      restaurant: "Local Breakfast Spot",
      cuisine: "Traditional Local Breakfast",
      location: "Old City, " + destination,
      cost: 150,
      dietaryFriendly: true,
      metadata: {
        bestTimeToVisit: "Early Morning (7 AM - 9 AM)",
        crowdLevel: "Moderate",
        rating: 4.3,
        category: "Traditional",
        specialties: "Local breakfast dishes, fresh juices",
        tips: "Popular with locals, arrive early"
      }
    },
    {
      time: "13:00",
      restaurant: "Hidden Gem Restaurant",
      cuisine: "Authentic Regional Cuisine",
      location: "Residential Area, " + destination,
      cost: 800,
      dietaryFriendly: true,
      metadata: {
        bestTimeToVisit: "Lunch (12 PM - 2 PM)",
        crowdLevel: "Low",
        rating: 4.8,
        category: "Fine Dining",
        specialties: "Chef's special, seasonal menu",
        tips: "Reservation recommended, dress casual"
      }
    },
    {
      time: "16:00",
      restaurant: "Café & Bakery",
      cuisine: "International & Local Pastries",
      location: "Art District, " + destination,
      cost: 250,
      dietaryFriendly: true,
      metadata: {
        bestTimeToVisit: "Afternoon (3 PM - 5 PM)",
        crowdLevel: "Moderate",
        rating: 4.4,
        category: "Café",
        specialties: "Fresh pastries, artisanal coffee",
        tips: "Great for relaxing, free WiFi"
      }
    },
    {
      time: "21:00",
      restaurant: "Rooftop Lounge",
      cuisine: "Modern Fusion",
      location: "City Center, " + destination,
      cost: 1200,
      dietaryFriendly: true,
      metadata: {
        bestTimeToVisit: "Evening (8 PM - 10 PM)",
        crowdLevel: "High",
        rating: 4.6,
        category: "Fine Dining",
        specialties: "Cocktails, city views",
        tips: "Dress code: smart casual, book in advance"
      }
    }
  ];

  return baseMeals;
};

// Helper function to format time
const formatTime = (time: string) => {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

// Component for displaying activity with metadata
const ActivityCard = ({ activity, showMetadata = false, destination = '' }: { activity: any, showMetadata?: boolean, destination?: string }) => (
  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
    <div className="flex-shrink-0">
      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
        <Clock className="w-6 h-6 text-primary-600" />
      </div>
    </div>
    <div className="flex-1">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-semibold text-gray-900">{activity.title}</h4>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{formatTime(activity.time)}</span>
          {activity.bookingRequired && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
              Booking Required
            </span>
          )}
        </div>
      </div>
      <p className="text-gray-600 mb-2">{activity.description}</p>
      
      {/* Metadata for additional activities */}
      {showMetadata && activity.metadata && (
        <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-blue-800 font-medium">{activity.metadata.bestTimeToVisit}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="text-blue-800">{activity.metadata.crowdLevel} Crowd</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-blue-800">{activity.metadata.difficulty}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-blue-800">{activity.metadata.rating}/5</span>
            </div>
          </div>
          <div className="mt-2 text-sm text-blue-700">
            <span className="font-medium">Category:</span> {activity.metadata.category}
          </div>
          {activity.metadata.tips && (
            <div className="mt-1 text-sm text-blue-600">
              <span className="font-medium">💡 Tip:</span> {activity.metadata.tips}
            </div>
          )}
        </div>
      )}
      
      <div className="flex items-center space-x-4 text-sm text-gray-500">
        <span className="flex items-center space-x-1">
          <MapPin className="w-4 h-4" />
          <span>{activity.location}</span>
        </span>
        <span className="flex items-center space-x-1">
          <Clock className="w-4 h-4" />
          <span>{activity.duration}</span>
        </span>
        {activity.cost && (
          <span className="flex items-center space-x-1">
            <DollarSign className="w-4 h-4" />
            <span>₹{activity.cost}</span>
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-col space-y-2">
        {activity.location && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View on Google Maps</span>
          </a>
        )}
        
        {/* Hashtag Links for tourist attractions */}
        {destination && (
          <CompactHashtagLink 
            placeName={activity.title} 
            destination={destination}
            className="justify-start"
          />
        )}
      </div>
    </div>
  </div>
);

// Component for displaying meal with metadata
const MealCard = ({ meal, showMetadata = false }: { meal: any, showMetadata?: boolean }) => (
  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
    <div className="flex-shrink-0">
      <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
        <DollarSign className="w-6 h-6 text-accent-600" />
      </div>
    </div>
    <div className="flex-1">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-semibold text-gray-900">{meal.restaurant}</h4>
        <span className="text-sm text-gray-500">{formatTime(meal.time)}</span>
      </div>
      <p className="text-gray-600 mb-2">{meal.cuisine}</p>
      
      {/* Metadata for additional meals */}
      {showMetadata && meal.metadata && (
        <div className="mb-3 p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-green-600" />
              <span className="text-green-800 font-medium">{meal.metadata.bestTimeToVisit}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4 text-green-600" />
              <span className="text-green-800">{meal.metadata.crowdLevel} Crowd</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-green-800">{meal.metadata.rating}/5</span>
            </div>
          </div>
          <div className="mt-2 text-sm text-green-700">
            <span className="font-medium">Category:</span> {meal.metadata.category}
            {meal.metadata.specialties && (
              <span className="ml-2">
                <span className="font-medium">Specialties:</span> {meal.metadata.specialties}
              </span>
            )}
          </div>
          {meal.metadata.tips && (
            <div className="mt-1 text-sm text-green-600">
              <span className="font-medium">💡 Tip:</span> {meal.metadata.tips}
            </div>
          )}
        </div>
      )}
      
      <div className="flex items-center space-x-4 text-sm text-gray-500">
        <span className="flex items-center space-x-1">
          <MapPin className="w-4 h-4" />
          <span>{meal.location}</span>
        </span>
        {meal.cost && (
          <span className="flex items-center space-x-1">
            <DollarSign className="w-4 h-4" />
            <span>₹{meal.cost}</span>
          </span>
        )}
        {meal.dietaryFriendly && (
          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            Dietary Friendly
          </span>
        )}
      </div>
      {meal.location && (
        <div className="mt-2">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(meal.location)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View on Google Maps</span>
          </a>
        </div>
      )}
    </div>
  </div>
);

export const ItineraryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tripData, setTripData] = useState<TripPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(0);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [rawTripData, setRawTripData] = useState<any>(null);
  const [expandedActivities, setExpandedActivities] = useState(false);
  const [expandedMeals, setExpandedMeals] = useState(false);
  const [showSaveDiscardModal, setShowSaveDiscardModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Get consistent user ID
  const getUserId = () => {
    let userId = localStorage.getItem('travelsome_user_id');
    if (!userId) {
      userId = 'user_' + Date.now();
      localStorage.setItem('travelsome_user_id', userId);
    }
    return userId;
  };

  useEffect(() => {
    const loadTripData = async () => {
      try {
        if (id) {
          console.log('📥 ===== LOADING TRIP DATA =====');
          console.log('Trip ID:', id);
          
          const trip = await tripPlans.getById(id);
          console.log('Raw trip data:', JSON.stringify(trip, null, 2));
          
          if (trip) {
            // Store raw data for debugging
            setRawTripData(trip);
            
            // Sanitize and validate trip data to prevent rendering issues
            console.log('🔍 Raw itinerary data type:', typeof trip.itinerary);
            console.log('🔍 Raw itinerary data:', JSON.stringify(trip.itinerary, null, 2));
            
            const sanitizedTrip = sanitizeTripData(trip);
            console.log('✅ Sanitized itinerary length:', sanitizedTrip.itinerary?.length || 0);
            console.log('✅ Sanitized trip data:', JSON.stringify(sanitizedTrip, null, 2));
            
            // Additional debugging for UI rendering
            console.log('🎯 UI Rendering Check:');
            console.log('- Has itinerary array:', Array.isArray(sanitizedTrip.itinerary));
            console.log('- Itinerary length:', sanitizedTrip.itinerary?.length || 0);
            if (sanitizedTrip.itinerary && sanitizedTrip.itinerary.length > 0) {
              const firstDay = sanitizedTrip.itinerary[0];
              console.log('- First day structure:', {
                hasDay: !!firstDay.day,
                hasDate: !!firstDay.date,
                hasActivities: Array.isArray(firstDay.activities),
                activitiesCount: firstDay.activities?.length || 0,
                hasMeals: Array.isArray(firstDay.meals),
                mealsCount: firstDay.meals?.length || 0,
                hasAccommodation: !!firstDay.accommodation
              });
            }
            
            setTripData(sanitizedTrip);
            
            // Check if this is a new itinerary that needs save/discard prompt
            if (!sanitizedTrip.saved && !sanitizedTrip.itineraryNumber) {
              setShowSaveDiscardModal(true);
            }
          } else {
            toast.error('Trip not found');
            navigate('/');
          }
        }
      } catch (error) {
        console.error('Error loading trip data:', error);
        toast.error('Failed to load trip data');
      } finally {
        setIsLoading(false);
      }
    };

    loadTripData();
  }, [id, navigate]);

  // Function to sanitize trip data and prevent rendering issues
  const sanitizeTripData = (trip: any): TripPlan => {
    const sanitized = { ...trip };
    
    // Handle nested itinerary structure - extract from trip.itinerary if it exists
    let itineraryData = sanitized.itinerary;
    
    // Check if itinerary data is wrapped in API response format
    if (itineraryData && typeof itineraryData === 'object' && itineraryData.candidates) {
      // Extract from Gemini API response format
      const textContent = itineraryData.candidates[0]?.content?.parts[0]?.text;
      if (textContent) {
        try {
          // Remove markdown code blocks if present
          const jsonMatch = textContent.match(/```json\n([\s\S]*?)\n```/);
          const jsonString = jsonMatch ? jsonMatch[1] : textContent;
          itineraryData = JSON.parse(jsonString);
        } catch (error) {
          console.error('Error parsing itinerary from API response:', error);
          itineraryData = [];
        }
      }
    }
    
    // Check if the first item has a nested 'trip' object with itinerary
    if (itineraryData && Array.isArray(itineraryData) && itineraryData.length > 0) {
      if (itineraryData[0] && itineraryData[0].trip && itineraryData[0].trip.itinerary) {
        itineraryData = itineraryData[0].trip.itinerary;
      }
    }
    
    // Ensure itinerary is an array and sanitize each item
    if (itineraryData && Array.isArray(itineraryData)) {
      sanitized.itinerary = itineraryData.map((day: any) => {
        const sanitizedDay = { ...day };
        
        // Sanitize activities
        if (sanitizedDay.activities && Array.isArray(sanitizedDay.activities)) {
          sanitizedDay.activities = sanitizedDay.activities.map((activity: any) => ({
            ...activity,
            // Map name to title if needed
            title: activity.title || activity.name || 'Activity',
            // Convert any objects to strings
            time: typeof activity.time === 'object' ? JSON.stringify(activity.time) : activity.time,
            description: typeof activity.description === 'object' ? JSON.stringify(activity.description) : activity.description,
            location: typeof activity.location === 'object' ? JSON.stringify(activity.location) : activity.location,
            duration: typeof activity.duration === 'object' ? JSON.stringify(activity.duration) : activity.duration,
            cost: typeof activity.cost === 'object' ? JSON.stringify(activity.cost) : activity.cost
          }));
        }
        
        // Sanitize meals
        if (sanitizedDay.meals && Array.isArray(sanitizedDay.meals)) {
          sanitizedDay.meals = sanitizedDay.meals.map((meal: any) => ({
            ...meal,
            time: typeof meal.time === 'object' ? JSON.stringify(meal.time) : meal.time,
            restaurant: typeof meal.restaurant === 'object' ? JSON.stringify(meal.restaurant) : meal.restaurant,
            cuisine: typeof meal.cuisine === 'object' ? JSON.stringify(meal.cuisine) : meal.cuisine,
            location: typeof meal.location === 'object' ? JSON.stringify(meal.location) : meal.location,
            cost: typeof meal.cost === 'object' ? JSON.stringify(meal.cost) : meal.cost
          }));
        }
        
        // Sanitize accommodation
        if (sanitizedDay.accommodation) {
          sanitizedDay.accommodation = {
            ...sanitizedDay.accommodation,
            name: typeof sanitizedDay.accommodation.name === 'object' ? JSON.stringify(sanitizedDay.accommodation.name) : sanitizedDay.accommodation.name,
            type: typeof sanitizedDay.accommodation.type === 'object' ? JSON.stringify(sanitizedDay.accommodation.type) : sanitizedDay.accommodation.type,
            location: typeof sanitizedDay.accommodation.location === 'object' ? JSON.stringify(sanitizedDay.accommodation.location) : sanitizedDay.accommodation.location,
            cost: typeof sanitizedDay.accommodation.cost === 'object' ? JSON.stringify(sanitizedDay.accommodation.cost) : sanitizedDay.accommodation.cost,
            amenities: Array.isArray(sanitizedDay.accommodation.amenities) 
              ? sanitizedDay.accommodation.amenities.map((amenity: any) => 
                  typeof amenity === 'object' ? JSON.stringify(amenity) : amenity
                )
              : []
          };
        }
        
        return sanitizedDay;
      });
    } else {
      // If no itinerary data found, create a default empty itinerary
      sanitized.itinerary = [];
    }
    
    // Sanitize weather data
    if (sanitized.weather) {
      sanitized.weather = {
        ...sanitized.weather,
        temperature: typeof sanitized.weather.temperature === 'object' ? JSON.stringify(sanitized.weather.temperature) : sanitized.weather.temperature,
        condition: typeof sanitized.weather.condition === 'object' ? JSON.stringify(sanitized.weather.condition) : sanitized.weather.condition,
        packingSuggestions: Array.isArray(sanitized.weather.packingSuggestions) 
          ? sanitized.weather.packingSuggestions.map((item: any) => 
              typeof item === 'object' ? JSON.stringify(item) : item
            )
          : []
      };
    }
    
    // Sanitize safety data
    if (sanitized.safety) {
      sanitized.safety = {
        ...sanitized.safety,
        safetyScore: typeof sanitized.safety.safetyScore === 'object' ? JSON.stringify(sanitized.safety.safetyScore) : sanitized.safety.safetyScore,
        advisories: Array.isArray(sanitized.safety.advisories) 
          ? sanitized.safety.advisories.map((item: any) => 
              typeof item === 'object' ? JSON.stringify(item) : item
            )
          : []
      };
    }
    
    return sanitized;
  };

  const calculateTripDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return Math.max(1, daysDiff); // At least 1 day
  };

  const getSafetyStatus = (safetyScore: number) => {
    if (safetyScore >= 8) return { status: 'safe', color: 'text-green-600', bg: 'bg-green-100' };
    if (safetyScore >= 6) return { status: 'moderate', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { status: 'caution', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleSaveItinerary = async () => {
    if (!tripData || !id) return;
    
    setIsSaving(true);
    try {
      const itineraryNumber = tripPlans.generateItineraryNumber();
      const success = await tripPlans.update(id, {
        saved: true,
        itineraryNumber: itineraryNumber
      });
      
      if (success) {
        setTripData(prev => prev ? { ...prev, saved: true, itineraryNumber } : null);
        setShowSaveDiscardModal(false);
        toast.success(`Itinerary #${itineraryNumber} saved successfully!`);
      } else {
        toast.error('Failed to save itinerary');
      }
    } catch (error) {
      console.error('Error saving itinerary:', error);
      toast.error('Failed to save itinerary');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardItinerary = () => {
    if (!tripData || !id) return;
    
    // For now, just close the modal and mark as discarded
    // In a real app, you might want to delete the itinerary
    setShowSaveDiscardModal(false);
    toast.success('Itinerary discarded');
  };

  const downloadItinerary = () => {
    if (!tripData) return;
    
    const content = `
# ${tripData.destination} Itinerary
**Dates:** ${new Date(tripData.startDate).toLocaleDateString()} - ${new Date(tripData.endDate).toLocaleDateString()}
**Budget:** ${tripData.budget ? `₹${tripData.budget.toLocaleString('en-IN')}` : 'Flexible'}

${tripData.itinerary.map((day: ItineraryItem, index: number) => `
## Day ${day.day} - ${day.date}

### Activities
${day.activities.map(activity => `
- **${formatTime(activity.time)}** - ${activity.title}
  - ${activity.description}
  - Location: ${activity.location}
  - Duration: ${activity.duration}
  ${activity.cost ? `- Cost: ₹${activity.cost}` : ''}
  ${activity.location ? `- Map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}` : ''}
`).join('')}

### Meals
${day.meals.map(meal => `
- **${formatTime(meal.time)}** - ${meal.restaurant}
  - Cuisine: ${meal.cuisine}
  - Location: ${meal.location}
  ${meal.cost ? `- Cost: ₹${meal.cost}` : ''}
  ${meal.location ? `- Map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(meal.location)}` : ''}
`).join('')}

### Accommodation
- **${day.accommodation.name}**
- Type: ${day.accommodation.type}
- Location: ${day.accommodation.location}
- Amenities: ${day.accommodation.amenities.join(', ')}
${day.accommodation.cost ? `- Cost: ₹${day.accommodation.cost}` : ''}
${day.accommodation.location ? `- Map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(day.accommodation.location)}` : ''}
`).join('')}
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tripData.destination.replace(/,/g, '')}-itinerary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Itinerary downloaded!');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="spinner" />
      </div>
    );
  }

  if (!tripData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Trip Not Found</h2>
        <p className="text-gray-600 mb-6">The trip you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </button>
      </div>
    );
  }

  const safetyStatus = getSafetyStatus(tripData.safety?.safetyScore || 0);

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowDebugModal(true)}
              className="btn-secondary flex items-center space-x-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
            >
              <Bug className="w-4 h-4" />
              <span>Debug Data</span>
            </button>
            <button
              onClick={downloadItinerary}
              className="btn-secondary flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button className="btn-secondary flex items-center space-x-2">
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Trip Overview */}
        <div className="card">
          <div className="card-body">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{tripData.destination}</h1>
                <div className="flex items-center space-x-4 text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(tripData.startDate).toLocaleDateString()} - {new Date(tripData.endDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{calculateTripDuration(tripData.startDate, tripData.endDate)} days</span>
                  </div>
                  {tripData.budget && tripData.budget > 0 && (
                    <div className="flex items-center space-x-1">
                      <DollarSign className="w-4 h-4" />
                      <span>₹{tripData.budget.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {tripData.budget === 0 && (
                    <div className="flex items-center space-x-1">
                      <DollarSign className="w-4 h-4" />
                      <span>Budget-friendly trip</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-4 md:mt-0 flex flex-col space-y-2">
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${safetyStatus.bg} ${safetyStatus.color}`}>
                  <Shield className="w-4 h-4" />
                  <span>Safety Score: {tripData.safety?.safetyScore || 'N/A'}/10</span>
                </div>
                
                {/* Itinerary Status */}
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                  tripData.saved 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {tripData.saved ? (
                    <>
                      <Star className="w-4 h-4" />
                      <span>Saved Itinerary #{tripData.itineraryNumber}</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4" />
                      <span>Draft Itinerary #{tripData.itineraryNumber}</span>
                    </>
                  )}
                </div>
                {tripData.interests && tripData.interests.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tripData.interests.map((interest: string, index: number) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {interest}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Weather & Safety Info */}
            <div className="grid md:grid-cols-2 gap-6">
              {tripData.weather && (
                <div className="bg-cyan-50 rounded-lg p-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-300 scrollbar-track-cyan-100 relative">
                  <div className="flex items-center space-x-2 mb-3">
                    <Cloud className="w-5 h-5 text-cyan-500" />
                    <h3 className="font-semibold text-cyan-700">Weather Forecast</h3>
                  </div>
                  
                  {/* Main Weather Info */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-3xl font-bold text-cyan-800">{tripData.weather.temperature}°C</div>
                      <div className="text-cyan-600 text-sm">{tripData.weather.condition}</div>
                    </div>
                    <div className="text-sm text-cyan-600">
                      <div className="flex justify-between">
                        <span>Humidity:</span>
                        <span className="font-medium">{tripData.weather.humidity}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Wind:</span>
                        <span className="font-medium">{tripData.weather.windSpeed} km/h</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rain Chance:</span>
                        <span className="font-medium">{tripData.weather.precipitation}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Packing Suggestions */}
                  {tripData.weather.packingSuggestions && tripData.weather.packingSuggestions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-cyan-700 mb-2">Packing Suggestions:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {tripData.weather.packingSuggestions.map((item: string, index: number) => (
                          <div key={index} className="flex items-center space-x-2 text-sm text-cyan-600">
                            <CheckCircle className="w-4 h-4 text-cyan-500" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Activity Recommendations */}
                  {tripData.weather.activityRecommendations && tripData.weather.activityRecommendations.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-cyan-700 mb-2">Weather-Optimized Activities:</p>
                      <div className="space-y-1">
                        {tripData.weather.activityRecommendations.map((item: string, index: number) => (
                          <div key={index} className="text-sm text-cyan-600 flex items-start space-x-2">
                            <Star className="w-4 h-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tripData.safety && (
                <div className="bg-green-50 rounded-lg p-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-green-300 scrollbar-track-green-100 relative">
                  <div className="flex items-center space-x-2 mb-3">
                    <Shield className="w-5 h-5 text-green-500" />
                    <h3 className="font-semibold text-green-700">Safety Information</h3>
                  </div>
                  
                  {/* Safety Score */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-green-700">Safety Score:</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-green-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${(tripData.safety.safetyScore / 10) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-bold text-green-800">{tripData.safety.safetyScore}/10</span>
                      </div>
                    </div>
                  </div>

                  {/* Safety Advisories */}
                  {tripData.safety.advisories && tripData.safety.advisories.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-green-700 mb-2">Important Advisories:</p>
                      <div className="space-y-2">
                        {tripData.safety.advisories.map((advisory: string, index: number) => (
                          <div key={index} className="flex items-start space-x-2 text-sm text-green-600">
                            <AlertCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{advisory}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Emergency Contacts */}
                  {tripData.safety.emergencyContacts && tripData.safety.emergencyContacts.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-green-700 mb-2">Emergency Contacts:</p>
                      <div className="grid grid-cols-1 gap-1">
                        {tripData.safety.emergencyContacts.map((contact: any, index: number) => (
                          <div key={index} className="flex justify-between items-center text-sm text-green-600">
                            <span>{contact.name}:</span>
                            <span className="font-mono font-medium">{contact.number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Safety Recommendations */}
                  {tripData.safety.recommendations && tripData.safety.recommendations.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-green-700 mb-2">Safety Tips:</p>
                      <div className="space-y-1">
                        {tripData.safety.recommendations.map((recommendation: string, index: number) => (
                          <div key={index} className="flex items-start space-x-2 text-sm text-green-600">
                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{recommendation}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Day Navigation */}
        <div className="card">
          <div className="card-body">
            <h2 className="text-xl font-semibold mb-4">Itinerary</h2>
            {tripData.itinerary && tripData.itinerary.length > 0 ? (
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {tripData.itinerary.map((day: ItineraryItem, index: number) => (
                  <button
                    key={day.day}
                    onClick={() => setActiveDay(index)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                      activeDay === index
                        ? 'bg-primary-100 text-primary-700 border border-primary-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Day {day.day}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Itinerary Data</h3>
                <p className="text-gray-600 mb-4">The itinerary data appears to be empty or malformed.</p>
                <button
                  onClick={() => setShowDebugModal(true)}
                  className="btn-secondary flex items-center space-x-2 mx-auto"
                >
                  <Bug className="w-4 h-4" />
                  <span>Debug Data</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Daily Itinerary */}
        {tripData.itinerary && tripData.itinerary.length > 0 && tripData.itinerary[activeDay] && (
          <motion.div
            key={activeDay}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Activities */}
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Activities</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {tripData.itinerary[activeDay].activities.length} recommended
                    </span>
                    <button
                      onClick={() => setExpandedActivities(!expandedActivities)}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      {expandedActivities ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          <span>Show Less</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          <span>More Options</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="card-body space-y-4">
                {/* Main recommended activities (first 2) */}
                {tripData.itinerary[activeDay].activities.slice(0, 2).map((activity: any, index: number) => (
                  <ActivityCard key={index} activity={activity} destination={tripData.destination} />
                ))}
                
                {/* Additional activities (expandable) */}
                {expandedActivities && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <div className="border-t pt-4">
                      <h4 className="text-md font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                        <Info className="w-4 h-4 text-blue-600" />
                        <span>Additional Activity Options</span>
                      </h4>
                      {generateAdditionalActivities(tripData.destination, activeDay + 1).map((activity: any, index: number) => (
                        <ActivityCard key={`additional-${index}`} activity={activity} showMetadata={true} destination={tripData.destination} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Meals */}
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Meals</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {tripData.itinerary[activeDay].meals.length} recommended
                    </span>
                    <button
                      onClick={() => setExpandedMeals(!expandedMeals)}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      {expandedMeals ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          <span>Show Less</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          <span>More Options</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="card-body space-y-4">
                {/* Main recommended meals (first 2) */}
                {tripData.itinerary[activeDay].meals.slice(0, 2).map((meal: any, index: number) => (
                  <MealCard key={index} meal={meal} />
                ))}
                
                {/* Additional meals (expandable) */}
                {expandedMeals && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <div className="border-t pt-4">
                      <h4 className="text-md font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                        <Info className="w-4 h-4 text-green-600" />
                        <span>Additional Dining Options</span>
                      </h4>
                      {generateAdditionalMeals(tripData.destination, activeDay + 1).map((meal: any, index: number) => (
                        <MealCard key={`additional-${index}`} meal={meal} showMetadata={true} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Accommodation */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold">Accommodation</h3>
              </div>
              <div className="card-body">
                <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-secondary-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2">{tripData.itinerary[activeDay].accommodation.name}</h4>
                    <p className="text-gray-600 mb-2">{tripData.itinerary[activeDay].accommodation.type}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{tripData.itinerary[activeDay].accommodation.location}</span>
                      </span>
                      {tripData.itinerary[activeDay].accommodation.cost && (
                        <span className="flex items-center space-x-1">
                          <DollarSign className="w-4 h-4" />
                          <span>₹{tripData.itinerary[activeDay].accommodation.cost}</span>
                        </span>
                      )}
                    </div>
                    {tripData.itinerary[activeDay].accommodation.location && (
                      <div className="mb-2">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tripData.itinerary[activeDay].accommodation.location)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>View on Google Maps</span>
                        </a>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {tripData.itinerary[activeDay].accommodation.amenities.map((amenity: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
      
      {/* Debug Modal */}
      <DebugModal
        isOpen={showDebugModal}
        onClose={() => setShowDebugModal(false)}
        data={rawTripData}
        title="Raw Trip Data Debug"
      />

      {/* Save/Discard Modal */}
      {showSaveDiscardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Save Your Itinerary?
              </h2>
              <p className="text-gray-600">
                Would you like to save this itinerary for future reference or discard it?
              </p>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleSaveItinerary}
                disabled={isSaving}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Star className="w-5 h-5" />
                    <span>Save Itinerary</span>
                  </div>
                )}
              </button>

              <button
                onClick={handleDiscardItinerary}
                disabled={isSaving}
                className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>Discard</span>
                </div>
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                You can always save it later from the itinerary page
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
