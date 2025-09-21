import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Clock, Users, Plane, ArrowRight, Sparkles } from 'lucide-react';
import { CompactHashtagLink } from './HashtagLink';

interface DestinationDiscoveryProps {
  onDestinationSelected: (destination: string) => void;
  onSkip: () => void;
}

interface DiscoveryForm {
  fromCity: string;
  season: string;
  duration: string;
  destinationType: string;
  travelerType: string;
}

const fromCities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune',
  'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore',
  'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara'
];

const seasons = [
  'January - March (Winter)',
  'April - June (Summer)', 
  'July - September (Monsoon)',
  'October - December (Post-Monsoon)'
];

const durations = [
  '1-2 days (Weekend)',
  '3-4 days (Short break)',
  '5-7 days (Week vacation)',
  '8-14 days (Extended vacation)',
  '15+ days (Long vacation)'
];

const destinationTypes = [
  'Domestic (Within India)',
  'International (Outside India)',
  'Both (Open to suggestions)'
];

const travelerTypes = [
  'Solo Traveler',
  'Couple',
  'Family with Kids',
  'Friends Group',
  'Business Travel',
  'Adventure Seekers',
  'Cultural Enthusiasts',
  'Relaxation Seekers'
];

const domesticRecommendations = {
  'January - March (Winter)': [
    { name: 'Goa', reason: 'Perfect beach weather, festivals like Carnival', type: 'Beach & Culture' },
    { name: 'Rajasthan', reason: 'Pleasant weather for desert exploration', type: 'Heritage & Culture' },
    { name: 'Kerala', reason: 'Cool weather, backwaters, Ayurveda', type: 'Nature & Wellness' },
    { name: 'Himachal Pradesh', reason: 'Snow in mountains, winter sports', type: 'Adventure & Nature' },
    { name: 'Tamil Nadu', reason: 'Temple festivals, pleasant weather', type: 'Spiritual & Culture' }
  ],
  'April - June (Summer)': [
    { name: 'Himachal Pradesh', reason: 'Cool hill stations, trekking season', type: 'Adventure & Nature' },
    { name: 'Kashmir', reason: 'Beautiful spring, tulip gardens', type: 'Nature & Culture' },
    { name: 'Ladakh', reason: 'Best time for road trips, clear skies', type: 'Adventure & Nature' },
    { name: 'Uttarakhand', reason: 'Hill stations, pilgrimage sites', type: 'Spiritual & Nature' },
    { name: 'Kerala', reason: 'Backwaters, monsoon preparation', type: 'Nature & Wellness' }
  ],
  'July - September (Monsoon)': [
    { name: 'Kerala', reason: 'Lush greenery, backwaters, Ayurveda', type: 'Nature & Wellness' },
    { name: 'Goa', reason: 'Off-season rates, fewer crowds', type: 'Beach & Culture' },
    { name: 'Karnataka', reason: 'Coffee plantations, waterfalls', type: 'Nature & Culture' },
    { name: 'Maharashtra', reason: 'Hill stations, monsoon beauty', type: 'Nature & Culture' },
    { name: 'Tamil Nadu', reason: 'Temple towns, cultural sites', type: 'Spiritual & Culture' }
  ],
  'October - December (Post-Monsoon)': [
    { name: 'Rajasthan', reason: 'Festival season, pleasant weather', type: 'Heritage & Culture' },
    { name: 'Gujarat', reason: 'Navratri, Rann of Kutch', type: 'Culture & Nature' },
    { name: 'Kerala', reason: 'Post-monsoon beauty, festivals', type: 'Nature & Culture' },
    { name: 'Tamil Nadu', reason: 'Temple festivals, pleasant weather', type: 'Spiritual & Culture' },
    { name: 'Andaman & Nicobar', reason: 'Best weather, water activities', type: 'Beach & Adventure' }
  ]
};

export const DestinationDiscovery: React.FC<DestinationDiscoveryProps> = ({
  onDestinationSelected,
  onSkip
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<DiscoveryForm>({
    fromCity: '',
    season: '',
    duration: '',
    destinationType: '',
    travelerType: ''
  });
  const [recommendations, setRecommendations] = useState<Array<{name: string, reason: string, type: string}>>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const steps = [
    { title: 'Where are you traveling from?', field: 'fromCity', options: fromCities },
    { title: 'When do you want to travel?', field: 'season', options: seasons },
    { title: 'How long is your trip?', field: 'duration', options: durations },
    { title: 'What type of destination?', field: 'destinationType', options: destinationTypes },
    { title: 'What type of traveler are you?', field: 'travelerType', options: travelerTypes }
  ];

  const handleOptionSelect = (value: string) => {
    const field = steps[currentStep].field as keyof DiscoveryForm;
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (currentStep < steps.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    } else {
      generateRecommendations();
    }
  };

  const generateRecommendations = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      let recs: Array<{name: string, reason: string, type: string}> = [];
      
      if (formData.destinationType === 'Domestic (Within India)' || formData.destinationType === 'Both (Open to suggestions)') {
        recs = domesticRecommendations[formData.season as keyof typeof domesticRecommendations] || [];
      }
      
      // Filter based on traveler type
      if (formData.travelerType === 'Family with Kids') {
        recs = recs.filter(rec => 
          rec.type.includes('Culture') || rec.type.includes('Nature') || rec.name === 'Goa'
        );
      } else if (formData.travelerType === 'Adventure Seekers') {
        recs = recs.filter(rec => 
          rec.type.includes('Adventure') || rec.name === 'Himachal Pradesh' || rec.name === 'Ladakh'
        );
      } else if (formData.travelerType === 'Cultural Enthusiasts') {
        recs = recs.filter(rec => 
          rec.type.includes('Culture') || rec.type.includes('Heritage') || rec.type.includes('Spiritual')
        );
      }
      
      setRecommendations(recs.slice(0, 5));
      setIsGenerating(false);
    }, 2000);
  };

  const getStepIcon = (stepIndex: number) => {
    switch (stepIndex) {
      case 0: return MapPin;
      case 1: return Calendar;
      case 2: return Clock;
      case 3: return Plane;
      case 4: return Users;
      default: return MapPin;
    }
  };

  const getProgress = () => {
    return ((currentStep + 1) / steps.length) * 100;
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-6"
          >
            <Sparkles className="w-16 h-16 text-blue-500" />
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Finding Perfect Destinations
          </h3>
          <p className="text-gray-600 mb-4">
            Our AI is analyzing your preferences to suggest the best places for your trip...
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-blue-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2 }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  if (recommendations.length > 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Perfect Destinations for You! ✨
            </h2>
            <p className="text-gray-600">
              Based on your preferences, here are our top recommendations:
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {recommendations.map((rec, index) => (
              <motion.div
                key={rec.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => onDestinationSelected(rec.name)}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{rec.name}</h3>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {rec.type}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{rec.reason}</p>
                
                {/* Hashtag Links */}
                <div className="mb-4">
                  <CompactHashtagLink 
                    placeName={rec.name} 
                    destination={rec.name + ', India'} 
                    className="justify-start"
                  />
                </div>
                
                <div className="flex items-center text-blue-600 font-medium">
                  <span>Select this destination</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={onSkip}
              className="text-gray-500 hover:text-gray-700 font-medium"
            >
              I have a specific destination in mind
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full"
      >
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm font-medium text-gray-600">
              {Math.round(getProgress())}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-blue-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${getProgress()}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Current Step */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                {React.createElement(getStepIcon(currentStep), {
                  className: "w-8 h-8 text-blue-600"
                })}
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              {steps[currentStep].title}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {steps[currentStep].options.map((option, index) => (
                <motion.button
                  key={option}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleOptionSelect(option)}
                  className="p-4 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{option}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Skip Button */}
        <div className="mt-8 text-center">
          <button
            onClick={onSkip}
            className="text-gray-500 hover:text-gray-700 font-medium"
          >
            I already know where I want to go
          </button>
        </div>
      </motion.div>
    </div>
  );
};
