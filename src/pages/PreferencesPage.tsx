import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Save, Wand2, User, Heart, Utensils, Home, Car, Baby, Activity, Shield, MapPin, Eye, Edit3, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { userPreferences } from '../database/database';
import { GeminiService } from '../services/geminiService';
import { UserPreferences } from '../services/storageService';

interface PreferencesForm {
  dietaryRestrictions: string[];
  accommodationPreference: string;
  roomFeatures: string[];
  desiredAmenities: string[];
  mobilityNeeds: string;
  activityLevel: string;
  childrenDetails: string;
  preferredActivities: string[];
  avoidedActivities: string[];
  proximityRequirements: string[];
  transportNeeds: string;
  naturalLanguagePreferences: string;
}

const dietaryOptions = [
  'Vegetarian', 'Vegan', 'Jain', 'Gluten-free', 'Dairy-free', 'Keto', 'Paleo', 
  'Halal', 'Kosher', 'Nut-free', 'Seafood-free', 'South Indian', 'North Indian', 'No restrictions'
];

const accommodationOptions = [
  'Hotel', 'Resort', 'Apartment', 'Villa', 'Hostel', 'Bed & Breakfast', 
  'Vacation Rental', 'Luxury Hotel', 'Budget Hotel', 'Boutique Hotel',
  'Heritage Hotel', 'Palace Hotel', 'Homestay', 'Guest House', 'Ashram'
];

const roomFeatureOptions = [
  'Sea view', 'Mountain view', 'City view', 'Suite', 'Kitchen', 'Balcony', 
  'Terrace', 'Jacuzzi', 'Fireplace', 'Private pool', 'Garden view'
];

const amenityOptions = [
  'Spa', 'Pool', 'Gym', 'Restaurant', 'Bar', 'Concierge', 'Room service', 
  'WiFi', 'Parking', 'Airport shuttle', 'Business center', 'Play area', 
  'Pet-friendly', 'Beach access', 'Ski access'
];

const activityLevelOptions = [
  'Very Low (minimal walking)', 'Low (light walking)', 'Moderate (regular walking)', 
  'High (lots of walking/hiking)', 'Very High (strenuous activities)'
];

const activityOptions = [
  'Sightseeing', 'Museums', 'Beaches', 'Trekking', 'Adventure sports', 'Wildlife safaris', 
  'Shopping', 'Nightlife', 'Food tours', 'Cultural events', 'Spiritual tourism', 
  'Relaxation', 'Photography', 'Wildlife watching', 'Historical sites',
  'Temple visits', 'Festival celebrations', 'Local handicrafts', 'Street food tours',
  'Ayurveda & wellness', 'Yoga retreats', 'Heritage walks', 'Village tourism'
];

const proximityOptions = [
  'Hospital', 'Pharmacy', 'Grocery store', 'Restaurant', 'Public transport', 
  'Airport', 'Beach', 'City center', 'Shopping mall', 'Park',
  'Temple', 'Railway station', 'Bus stand', 'ATM', 'Bank'
];

const transportOptions = [
  'Public transport', 'Private car', 'Rental car', 'Taxi/Uber', 'Walking', 
  'Bicycle', 'Scooter', 'Bus tours', 'Private driver', 'Mixed',
  'Auto-rickshaw', 'Cycle-rickshaw', 'Metro', 'Local train', 'Bike rental'
];

export const PreferencesPage: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [userPrefs, setUserPrefs] = useState<UserPreferences | null>(null);
  const [userId] = useState('user_' + Date.now()); // Simple user ID generation

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<PreferencesForm>({
    defaultValues: {
      dietaryRestrictions: [],
      accommodationPreference: '',
      roomFeatures: [],
      desiredAmenities: [],
      mobilityNeeds: '',
      activityLevel: '',
      childrenDetails: '',
      preferredActivities: [],
      avoidedActivities: [],
      proximityRequirements: [],
      transportNeeds: '',
      naturalLanguagePreferences: ''
    }
  });

  const watchedValues = watch();

  // Check if there are any saved preferences
  const hasSavedPreferences = (prefs: UserPreferences | null): boolean => {
    if (!prefs) return false;
    
    // Helper function to check if a value is a non-empty array
    const hasNonEmptyArray = (value: any): boolean => {
      if (!value) return false;
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) && parsed.length > 0;
        } catch {
          return false;
        }
      }
      return false;
    };
    
    // Helper function to check if a value is a non-empty string
    const hasNonEmptyString = (value: any): boolean => {
      return value && typeof value === 'string' && value.trim().length > 0;
    };
    
    return !!(
      hasNonEmptyArray(prefs.dietaryRestrictions) ||
      hasNonEmptyString(prefs.accommodationPreference) ||
      hasNonEmptyArray(prefs.roomFeatures) ||
      hasNonEmptyArray(prefs.desiredAmenities) ||
      hasNonEmptyString(prefs.mobilityNeeds) ||
      hasNonEmptyString(prefs.activityLevel) ||
      hasNonEmptyString(prefs.childrenDetails) ||
      hasNonEmptyArray(prefs.preferredActivities) ||
      hasNonEmptyArray(prefs.avoidedActivities) ||
      hasNonEmptyArray(prefs.proximityRequirements) ||
      hasNonEmptyString(prefs.transportNeeds) ||
      hasNonEmptyString(prefs.naturalLanguagePreferences)
    );
  };

  // Create a formatted summary of saved preferences
  const createPreferencesSummary = (prefs: UserPreferences | null) => {
    if (!prefs) return [];
    
    // Helper function to safely get array values
    const getArrayValue = (value: any): string[] => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };
    
    const summary = [];
    
    const dietaryRestrictions = getArrayValue(prefs.dietaryRestrictions);
    if (dietaryRestrictions.length > 0) {
      summary.push({
        category: 'Dietary Restrictions',
        icon: Utensils,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        items: dietaryRestrictions
      });
    }
    
    if (prefs.accommodationPreference) {
      summary.push({
        category: 'Accommodation',
        icon: Home,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        items: [prefs.accommodationPreference]
      });
    }
    
    const roomFeatures = getArrayValue(prefs.roomFeatures);
    if (roomFeatures.length > 0) {
      summary.push({
        category: 'Room Features',
        icon: Heart,
        color: 'text-pink-600',
        bgColor: 'bg-pink-50',
        items: roomFeatures
      });
    }
    
    const desiredAmenities = getArrayValue(prefs.desiredAmenities);
    if (desiredAmenities.length > 0) {
      summary.push({
        category: 'Desired Amenities',
        icon: Shield,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        items: desiredAmenities
      });
    }
    
    if (prefs.mobilityNeeds) {
      summary.push({
        category: 'Special Needs',
        icon: Shield,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        items: [prefs.mobilityNeeds]
      });
    }
    
    if (prefs.activityLevel) {
      summary.push({
        category: 'Activity Level',
        icon: Activity,
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50',
        items: [prefs.activityLevel]
      });
    }
    
    if (prefs.childrenDetails) {
      summary.push({
        category: 'Children Details',
        icon: Baby,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        items: [prefs.childrenDetails]
      });
    }
    
    const preferredActivities = getArrayValue(prefs.preferredActivities);
    if (preferredActivities.length > 0) {
      summary.push({
        category: 'Preferred Activities',
        icon: Activity,
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        items: preferredActivities
      });
    }
    
    const avoidedActivities = getArrayValue(prefs.avoidedActivities);
    if (avoidedActivities.length > 0) {
      summary.push({
        category: 'Avoided Activities',
        icon: X,
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        items: avoidedActivities
      });
    }
    
    const proximityRequirements = getArrayValue(prefs.proximityRequirements);
    if (proximityRequirements.length > 0) {
      summary.push({
        category: 'Proximity Requirements',
        icon: MapPin,
        color: 'text-cyan-600',
        bgColor: 'bg-cyan-50',
        items: proximityRequirements
      });
    }
    
    if (prefs.transportNeeds) {
      summary.push({
        category: 'Transport Needs',
        icon: Car,
        color: 'text-gray-600',
        bgColor: 'bg-gray-50',
        items: [prefs.transportNeeds]
      });
    }
    
    if (prefs.naturalLanguagePreferences) {
      summary.push({
        category: 'Natural Language Notes',
        icon: User,
        color: 'text-slate-600',
        bgColor: 'bg-slate-50',
        items: [prefs.naturalLanguagePreferences]
      });
    }
    
    return summary;
  };

  useEffect(() => {
    // Load existing preferences
    const loadPreferences = async () => {
      try {
        const existing = await userPreferences.get(userId);
        
        if (existing) {
          setUserPrefs(existing);
          
          Object.keys(existing).forEach(key => {
            if (key !== 'id' && key !== 'userId' && key !== 'createdAt' && key !== 'updatedAt') {
              const value = (existing as any)[key];
              if (value) {
                try {
                  const parsedValue = JSON.parse(value);
                  setValue(key as keyof PreferencesForm, parsedValue);
                } catch {
                  setValue(key as keyof PreferencesForm, value);
                }
              }
            }
          });
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    };

    loadPreferences();
  }, [userId, setValue]);

  const handleArrayToggle = (field: keyof PreferencesForm, value: string) => {
    const currentArray = watchedValues[field] as string[] || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    setValue(field, newArray);
  };

  const analyzeNaturalLanguage = async () => {
    const naturalLanguage = watchedValues.naturalLanguagePreferences;
    if (!naturalLanguage.trim()) {
      toast.error('Please enter your preferences in natural language first');
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await GeminiService.analyzePreferences(naturalLanguage);
      
      // Apply analyzed preferences to form
      if (analysis.dietaryRestrictions && Array.isArray(analysis.dietaryRestrictions)) {
        setValue('dietaryRestrictions', analysis.dietaryRestrictions);
      }
      
      if (analysis.accommodationPreferences) {
        // Handle both string and array formats
        const accommodationPref = typeof analysis.accommodationPreferences === 'string' 
          ? analysis.accommodationPreferences 
          : analysis.accommodationPreferences.join(', ');
        setValue('accommodationPreference', accommodationPref);
      }
      
      if (analysis.activityPreferences && Array.isArray(analysis.activityPreferences)) {
        setValue('preferredActivities', analysis.activityPreferences);
      }
      
      if (analysis.interests && Array.isArray(analysis.interests)) {
        setValue('preferredActivities', analysis.interests);
      }
      
      if (analysis.specialRequirements) {
        setValue('mobilityNeeds', analysis.specialRequirements);
      }

      // Auto-save the analyzed preferences
      const currentFormData = {
        dietaryRestrictions: analysis.dietaryRestrictions && Array.isArray(analysis.dietaryRestrictions) ? analysis.dietaryRestrictions : watchedValues.dietaryRestrictions,
        accommodationPreference: analysis.accommodationPreferences || watchedValues.accommodationPreference,
        roomFeatures: watchedValues.roomFeatures,
        desiredAmenities: watchedValues.desiredAmenities,
        mobilityNeeds: analysis.specialRequirements || watchedValues.mobilityNeeds,
        activityLevel: watchedValues.activityLevel,
        childrenDetails: watchedValues.childrenDetails,
        preferredActivities: analysis.activityPreferences && Array.isArray(analysis.activityPreferences) ? analysis.activityPreferences : (analysis.interests && Array.isArray(analysis.interests) ? analysis.interests : watchedValues.preferredActivities),
        avoidedActivities: watchedValues.avoidedActivities,
        proximityRequirements: watchedValues.proximityRequirements,
        transportNeeds: watchedValues.transportNeeds,
        naturalLanguagePreferences: watchedValues.naturalLanguagePreferences
      };
      
      try {
        await userPreferences.save(userId, currentFormData);
        
        // Update the user preferences state
        const updatedPrefs = await userPreferences.get(userId);
        setUserPrefs(updatedPrefs);
        
        toast.success('Preferences analyzed, applied, and saved successfully!');
      } catch (saveError) {
        console.error('Error auto-saving analyzed preferences:', saveError);
        toast.success('Preferences analyzed and applied successfully! (Save manually if needed)');
      }
    } catch (error) {
      console.error('Error analyzing preferences:', error);
      toast.error('Failed to analyze preferences. Please try again or fill out the form manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onSubmit = async (data: PreferencesForm) => {
    setIsSaving(true);
    try {
      await userPreferences.save(userId, data);
      
      // Refresh the user preferences to show updated summary
      const updatedPrefs = await userPreferences.get(userId);
      setUserPrefs(updatedPrefs);
      
      toast.success('Preferences saved successfully!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const clearAllPreferences = async () => {
    if (window.confirm('Are you sure you want to clear all your saved preferences? This action cannot be undone.')) {
      try {
        // Clear all form values
        setValue('dietaryRestrictions', []);
        setValue('accommodationPreference', '');
        setValue('roomFeatures', []);
        setValue('desiredAmenities', []);
        setValue('mobilityNeeds', '');
        setValue('activityLevel', '');
        setValue('childrenDetails', '');
        setValue('preferredActivities', []);
        setValue('avoidedActivities', []);
        setValue('proximityRequirements', []);
        setValue('transportNeeds', '');
        setValue('naturalLanguagePreferences', '');
        
        // Clear from backend
        await userPreferences.delete(userId);
        setUserPrefs(null);
        setShowSummary(false);
        
        toast.success('All preferences cleared successfully!');
      } catch (error) {
        console.error('Error clearing preferences:', error);
        toast.error('Failed to clear preferences. Please try again.');
      }
    }
  };

  const MultiSelectField = ({ 
    title, 
    options, 
    field, 
    icon: Icon 
  }: { 
    title: string; 
    options: string[]; 
    field: keyof PreferencesForm; 
    icon: React.ComponentType<any>;
  }) => {
    // Helper function to safely get array values from userPrefs
    const getArrayValue = (value: any): string[] => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };
    
    const savedData = userPrefs ? getArrayValue((userPrefs as any)[field]) : [];
    const hasSavedData = savedData.length > 0;
    const currentValues = watchedValues[field] as string[] || [];
    
    return (
      <div className="space-y-3">
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
          <Icon className="w-4 h-4" />
          <span>{title}</span>
          {hasSavedData && (
            <div className="flex items-center space-x-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs text-green-600 font-medium">Saved</span>
            </div>
          )}
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleArrayToggle(field, option)}
              className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 relative ${
                currentValues.includes(option)
                  ? 'bg-primary-100 border-primary-500 text-primary-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-primary-300'
              }`}
            >
              {option}
              {currentValues.includes(option) && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-2 h-2 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Travel Preferences</h1>
          <p className="text-gray-600">Tell us about your travel style and preferences</p>
          
        </div>

        {/* Saved Preferences Summary */}
        {userPrefs && hasSavedPreferences(userPrefs) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-gradient-to-r from-green-50 to-blue-50 border-green-200"
          >
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <h2 className="text-xl font-semibold text-green-700">Your Saved Preferences</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowSummary(!showSummary)}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-green-600 hover:text-green-800 hover:bg-green-100 rounded-lg transition-colors"
                  >
                    {showSummary ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                    <span>{showSummary ? 'Hide Details' : 'View Details'}</span>
                  </button>
                </div>
              </div>
              <p className="text-green-600 mt-1">
                These preferences will be automatically applied to your trip planning
              </p>
            </div>
            
            {showSummary && (
              <div className="card-body">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {createPreferencesSummary(userPrefs).map((section, index) => {
                    const IconComponent = section.icon;
                    return (
                      <div key={index} className={`${section.bgColor} rounded-lg p-4 border border-opacity-20`}>
                        <div className="flex items-center space-x-2 mb-3">
                          <IconComponent className={`w-5 h-5 ${section.color}`} />
                          <h3 className={`font-semibold ${section.color}`}>{section.category}</h3>
                        </div>
                        <div className="space-y-1">
                          {section.items.map((item, itemIndex) => (
                            <div key={itemIndex} className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${section.color.replace('text-', 'bg-')}`}></div>
                              <span className="text-sm text-gray-700">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm text-blue-800 font-medium">💡 Pro Tip</p>
                      <p className="text-sm text-blue-700">
                        Your preferences are automatically used when generating itineraries. 
                        You can update them anytime by editing the form below.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Natural Language Input */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Wand2 className="w-6 h-6 text-primary-500" />
                <span>Natural Language Preferences</span>
              </h2>
              <p className="text-gray-600 mt-1">Describe your travel preferences in your own words</p>
            </div>
            <div className="card-body space-y-4">
              <textarea
                {...register('naturalLanguagePreferences')}
                placeholder="I love adventure travel, prefer vegetarian food, enjoy hiking and photography, want to stay in boutique hotels with spa facilities, and need wheelchair accessibility..."
                className="form-textarea h-32"
              />
              <button
                type="button"
                onClick={analyzeNaturalLanguage}
                disabled={isAnalyzing}
                className="btn-secondary flex items-center space-x-2"
              >
                {isAnalyzing ? (
                  <div className="spinner" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
                <span>{isAnalyzing ? 'Analyzing...' : 'Analyze & Apply'}</span>
              </button>
              <p className="text-xs text-gray-500 mt-2">
                💡 Tip: Be specific about your preferences (e.g., "vegetarian, sea view rooms, jacuzzi, traveling with pregnant wife, sightseeing, grocery store nearby")
              </p>
            </div>
          </div>

          {/* Dietary Restrictions */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Utensils className="w-6 h-6 text-primary-500" />
                <span>Dietary Preferences</span>
              </h2>
            </div>
            <div className="card-body">
              <MultiSelectField
                title="Dietary Restrictions"
                options={dietaryOptions}
                field="dietaryRestrictions"
                icon={Utensils}
              />
            </div>
          </div>

          {/* Accommodation Preferences */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Home className="w-6 h-6 text-primary-500" />
                <span>Accommodation Preferences</span>
              </h2>
            </div>
            <div className="card-body space-y-6">
              <div className="space-y-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <Home className="w-4 h-4" />
                  <span>Preferred Accommodation Type</span>
                  {userPrefs?.accommodationPreference && (
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Saved</span>
                    </div>
                  )}
                </label>
                <select {...register('accommodationPreference')} className="form-select">
                  <option value="">Select accommodation type</option>
                  {accommodationOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <MultiSelectField
                title="Room Features"
                options={roomFeatureOptions}
                field="roomFeatures"
                icon={Home}
              />

              <MultiSelectField
                title="Desired Amenities"
                options={amenityOptions}
                field="desiredAmenities"
                icon={Heart}
              />
            </div>
          </div>

          {/* Special Needs */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Shield className="w-6 h-6 text-primary-500" />
                <span>Special Needs & Requirements</span>
              </h2>
            </div>
            <div className="card-body space-y-6">
              <div className="space-y-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <Shield className="w-4 h-4" />
                  <span>Mobility or Health Needs</span>
                  {userPrefs?.mobilityNeeds && (
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Saved</span>
                    </div>
                  )}
                </label>
                <input
                  {...register('mobilityNeeds')}
                  placeholder="e.g., wheelchair accessible, pregnant, elderly-friendly..."
                  className="form-input"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <Activity className="w-4 h-4" />
                  <span>Activity Level</span>
                  {userPrefs?.activityLevel && (
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Saved</span>
                    </div>
                  )}
                </label>
                <select {...register('activityLevel')} className="form-select">
                  <option value="">Select activity level</option>
                  {activityLevelOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <Baby className="w-4 h-4" />
                  <span>Children Details</span>
                  {userPrefs?.childrenDetails && (
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Saved</span>
                    </div>
                  )}
                </label>
                <input
                  {...register('childrenDetails')}
                  placeholder="e.g., 2 children ages 5 and 8, special needs..."
                  className="form-input"
                />
              </div>
            </div>
          </div>

          {/* Activities */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Activity className="w-6 h-6 text-primary-500" />
                <span>Activity Preferences</span>
              </h2>
            </div>
            <div className="card-body space-y-6">
              <MultiSelectField
                title="Preferred Activities"
                options={activityOptions}
                field="preferredActivities"
                icon={Heart}
              />

              <MultiSelectField
                title="Activities to Avoid"
                options={activityOptions}
                field="avoidedActivities"
                icon={Activity}
              />
            </div>
          </div>

          {/* Location & Transport */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-semibold flex items-center space-x-2">
                <Car className="w-6 h-6 text-primary-500" />
                <span>Location & Transport</span>
              </h2>
            </div>
            <div className="card-body space-y-6">
              <MultiSelectField
                title="Proximity Requirements"
                options={proximityOptions}
                field="proximityRequirements"
                icon={MapPin}
              />

              <div className="space-y-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <Car className="w-4 h-4" />
                  <span>Transport Needs</span>
                  {userPrefs?.transportNeeds && (
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Saved</span>
                    </div>
                  )}
                </label>
                <select {...register('transportNeeds')} className="form-select">
                  <option value="">Select transport preference</option>
                  {transportOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center space-x-4">
              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary flex items-center space-x-2 text-lg px-8 py-4"
              >
                {isSaving ? (
                  <div className="spinner" />
                ) : (
                  <Save className="w-5 h-5" />
                )}
                <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
              </button>
              
              {userPrefs && hasSavedPreferences(userPrefs) && (
                <button
                  type="button"
                  onClick={clearAllPreferences}
                  className="btn-secondary flex items-center space-x-2 text-red-600 hover:text-red-800 hover:bg-red-50 border-red-200"
                >
                  <X className="w-5 h-5" />
                  <span>Clear All</span>
                </button>
              )}
            </div>
            
            {userPrefs && hasSavedPreferences(userPrefs) && (
              <p className="text-sm text-gray-500 text-center">
                💾 You have saved preferences. They will be automatically applied to your trip planning.
              </p>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};
