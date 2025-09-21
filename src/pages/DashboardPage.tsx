import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Plane, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Shield, 
  Cloud, 
  Camera,
  Plus,
  ArrowRight,
  Star,
  Clock
} from 'lucide-react';
import { tripPlans } from '../database/database';
import { TripPlan } from '../services/storageService';
import { DestinationPrompt } from '../components/DestinationPrompt';

export const DashboardPage: React.FC = () => {
  const location = useLocation();
  const [tripPlansList, setTripPlansList] = useState<TripPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDestinationPrompt, setShowDestinationPrompt] = useState(false);

  // Use a consistent user ID - get from localStorage or create one
  const getUserId = () => {
    let userId = localStorage.getItem('travelsome_user_id');
    if (!userId) {
      userId = 'user_' + Date.now();
      localStorage.setItem('travelsome_user_id', userId);
    }
    return userId;
  };

  const loadTripPlans = async () => {
    try {
      const userId = getUserId();
      console.log('Dashboard: Loading trip plans for user:', userId);
      const plans = await tripPlans.getByUser(userId);
      console.log('Dashboard: Found plans:', plans);
      setTripPlansList(plans || []);
    } catch (error) {
      console.error('Error loading trip plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTripPlans();
  }, []);

  // Refresh trip plans when returning to dashboard
  useEffect(() => {
    const handleFocus = () => {
      loadTripPlans();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Refresh when navigating back to dashboard
  useEffect(() => {
    if (location.pathname === '/') {
      loadTripPlans();
    }
  }, [location.pathname]);

  const handlePlanNewTrip = () => {
    setShowDestinationPrompt(true);
  };

  const handleKnowDestination = () => {
    setShowDestinationPrompt(false);
    // Navigate to trip planner with regular form
    window.location.href = '/planner';
  };

  const handleDiscoverDestination = () => {
    setShowDestinationPrompt(false);
    // Navigate to trip planner with discovery flow
    window.location.href = '/planner?discover=true';
  };

  const handleClosePrompt = () => {
    setShowDestinationPrompt(false);
  };

  const features = [
    {
      icon: MapPin,
      title: 'India-Focused AI',
      description: 'Get personalized itineraries for exploring India\'s diverse destinations',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Cloud,
      title: 'Monsoon Awareness',
      description: 'Weather forecasts and seasonal travel recommendations for India',
      color: 'from-cyan-500 to-cyan-600'
    },
    {
      icon: Shield,
      title: 'Safety Intelligence',
      description: 'Travel advisories and safety scores for Indian destinations',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: Camera,
      title: 'Cultural Insights',
      description: 'Discover local festivals, traditions, and authentic experiences',
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const stats = [
    { label: 'Itineraries Generated', value: tripPlansList.length, icon: Plane },
    { label: 'Saved Itineraries', value: tripPlansList.filter(t => t.saved).length, icon: Star },
    { label: 'Total Budget', value: `₹${tripPlansList.reduce((sum, t) => sum + (t.budget || 0), 0).toLocaleString('en-IN')}`, icon: DollarSign },
    { label: 'Success Rate', value: '98%', icon: TrendingUp }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-6"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
          Explore Incredible
          <span className="gradient-text block">India</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          AI-powered travel planning for discovering India's diverse cultures, heritage, and natural beauty
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={handlePlanNewTrip} className="btn-primary text-lg px-8 py-4">
            <Plus className="w-5 h-5 mr-2" />
            Plan New Trip
          </button>
          <Link to="/preferences" className="btn-secondary text-lg px-8 py-4">
            <ArrowRight className="w-5 h-5 mr-2" />
            Set Preferences
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card text-center">
              <div className="card-body">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-bold text-center text-gray-900">Why Choose TravelSome for India?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                className="card hover:scale-105 transition-transform duration-300"
              >
                <div className="card-body text-center">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Itineraries */}
      {tripPlansList.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-900">Recent Itineraries</h2>
            <div className="flex space-x-2">
              <button 
                onClick={loadTripPlans}
                className="btn-secondary"
                title="Refresh itineraries"
              >
                <Clock className="w-4 h-4 mr-2" />
                Refresh
              </button>
              <Link to="/planner" className="btn-secondary">
                <Plus className="w-4 h-4 mr-2" />
                New Trip
              </Link>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tripPlansList.slice(0, 6).map((trip, index) => (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="card hover:scale-105 transition-transform duration-300"
              >
                <div className="card-body">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                        <span className="text-primary-600 font-bold text-sm">
                          #{trip.itineraryNumber || index + 1}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Itinerary #{trip.itineraryNumber || index + 1}</h3>
                        <p className="text-sm text-gray-600">{trip.destination}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {trip.saved ? (
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="text-sm text-gray-600">
                        {trip.saved ? 'Saved' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</span>
                    </div>
                    {trip.budget && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <DollarSign className="w-4 h-4" />
                        <span>₹{trip.budget.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{Math.ceil((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24))} days</span>
                    </div>
                  </div>

                  {trip.interests && trip.interests.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {trip.interests.slice(0, 3).map((interest: string, index: number) => (
                          <span key={index} className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">
                            {interest}
                          </span>
                        ))}
                        {trip.interests.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{trip.interests.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <Link
                    to={`/itinerary/${trip.id}`}
                    className="btn-primary w-full text-center"
                  >
                    View Itinerary
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {tripPlansList.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center py-12"
        >
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Plane className="w-12 h-12 text-primary-500" />
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">No trips planned yet</h3>
          <p className="text-gray-600 mb-6">Start your journey by planning your first trip!</p>
          <Link to="/planner" className="btn-primary text-lg px-8 py-4">
            <Plus className="w-5 h-5 mr-2" />
            Plan Your First Trip
          </Link>
        </motion.div>
      )}

      {/* Destination Prompt Modal */}
      {showDestinationPrompt && (
        <DestinationPrompt
          onKnowDestination={handleKnowDestination}
          onDiscoverDestination={handleDiscoverDestination}
          onClose={handleClosePrompt}
        />
      )}
    </div>
  );
};

