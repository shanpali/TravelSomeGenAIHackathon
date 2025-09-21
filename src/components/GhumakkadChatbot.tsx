import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2,
  MapPin,
  Calendar,
  DollarSign,
  Heart,
  Sparkles
} from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { loggingService, createRequestMetadata } from '../services/loggingService';
import { userPreferences } from '../database/database';
import { UserPreferences } from '../services/storageService';
import toast from 'react-hot-toast';

interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  message: string;
  timestamp: Date;
  metadata?: any;
}

interface GhumakkadChatbotProps {
  onTripPlan?: (destination: string, dates: { start: string; end: string }, budget: number) => void;
}

export const GhumakkadChatbot: React.FC<GhumakkadChatbotProps> = ({ onTripPlan }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userPrefs, setUserPrefs] = useState<UserPreferences | null>(null);
  const [personalizedData, setPersonalizedData] = useState<{
    greeting: string;
    recommendations: string[];
    quickActions: Array<{ icon: string; text: string; action: string }>;
  } | null>(null);
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history and user preferences on component mount
  useEffect(() => {
    loadChatHistory();
    loadUserPreferences();
  }, []);

  // Load user preferences when chatbot opens
  useEffect(() => {
    if (isOpen && !userPrefs && !isLoadingPreferences) {
      loadUserPreferences();
    }
  }, [isOpen, userPrefs, isLoadingPreferences]);

  // Save chat history whenever messages change
  useEffect(() => {
    saveChatHistory();
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatHistory = () => {
    try {
      const saved = localStorage.getItem('ghumakkad_chat_history');
      if (saved) {
        const parsedMessages = JSON.parse(saved).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        
        // Only keep messages from last 10 days
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
        
        const recentMessages = parsedMessages.filter((msg: ChatMessage) => 
          msg.timestamp > tenDaysAgo
        );
        
        setMessages(recentMessages);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const loadUserPreferences = async () => {
    if (isLoadingPreferences) return;
    
    setIsLoadingPreferences(true);
    try {
      // Use a simple user ID for now - in production, this would come from authentication
      const userId = 'user_' + Date.now();
      const preferences = await userPreferences.get(userId);
      
      if (preferences) {
        setUserPrefs(preferences);
        
        // Generate personalized recommendations
        try {
          const personalized = await GeminiService.generatePersonalizedRecommendations(preferences);
          setPersonalizedData(personalized);
          
          // Add personalized greeting as first message if no messages exist
          if (messages.length === 0) {
            addMessage('bot', personalized.greeting);
          }
        } catch (error) {
          console.error('Error generating personalized recommendations:', error);
          // Use fallback recommendations
          const fallback = GeminiService.getFallbackRecommendations(preferences);
          setPersonalizedData(fallback);
          
          if (messages.length === 0) {
            addMessage('bot', fallback.greeting);
          }
        }
      }
    } catch (error) {
      console.error('Error loading user preferences:', error);
    } finally {
      setIsLoadingPreferences(false);
    }
  };

  const saveChatHistory = () => {
    try {
      localStorage.setItem('ghumakkad_chat_history', JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (type: 'user' | 'bot', message: string, metadata?: any) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date(),
      metadata
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isTyping) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    addMessage('user', userMessage);

    setIsTyping(true);

    try {
      const requestId = loggingService.logAIRequest('Chatbot', 'processUserMessage', {
        userMessage,
        messageLength: userMessage.length
      }, createRequestMetadata());
      
      // Generate AI response using Gemini
      const response = await GeminiService.generateText(`
        You are Ghumakkad, an AI travel assistant for India. Help users with:
        1. Trip planning and recommendations
        2. Destination information
        3. Travel tips and advice
        4. Budget planning
        5. Cultural insights
        6. Weather and safety information
        
        User's question: "${userMessage}"
        
        Respond in a friendly, helpful manner. If they want to plan a trip, ask for:
        - Destination
        - Travel dates
        - Budget
        - Interests/preferences
        
        Keep responses concise but informative. Use emojis appropriately.
      `);

      loggingService.logAIResponse(requestId, true, {
        responseLength: response.length,
        hasEmojis: /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/u.test(response)
      });

      addMessage('bot', response);

      // Check if user wants to plan a trip
      if (userMessage.toLowerCase().includes('plan') || userMessage.toLowerCase().includes('trip')) {
        setTimeout(() => {
          addMessage('bot', 'Would you like me to help you plan a detailed itinerary? I can create a personalized travel plan for any destination in India! 🇮🇳✨');
        }, 1000);
      }

    } catch (error) {
      loggingService.error('Chatbot', 'AIResponseGenerationFailed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userMessage
      }, createRequestMetadata());
      
      addMessage('bot', 'Sorry, I encountered an error. Please try again or contact support. 😔');
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChatHistory = () => {
    setMessages([]);
    localStorage.removeItem('ghumakkad_chat_history');
    toast.success('Chat history cleared!');
  };

  const getQuickActions = () => {
    if (personalizedData && personalizedData.quickActions) {
      return personalizedData.quickActions.map(action => ({
        icon: action.icon === 'MapPin' ? MapPin : 
              action.icon === 'Calendar' ? Calendar :
              action.icon === 'Heart' ? Heart :
              action.icon === 'DollarSign' ? DollarSign : MapPin,
        text: action.text,
        action: action.action
      }));
    }
    
    return [
      { icon: MapPin, text: 'Suggest destinations', action: 'What are the best places to visit in India?' },
      { icon: Calendar, text: 'Plan my trip', action: 'Help me plan a 5-day trip to Rajasthan' },
      { icon: DollarSign, text: 'Budget advice', action: 'What\'s a good budget for a week in Goa?' },
      { icon: Heart, text: 'Romantic places', action: 'Suggest romantic destinations in India' }
    ];
  };

  return (
    <>
      {/* Chat Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageCircle className="w-6 h-6" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Ghumakkad</h3>
                  <p className="text-xs opacity-90">Your AI Travel Assistant</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={clearChatHistory}
                  className="text-white hover:bg-white hover:bg-opacity-20 p-1 rounded"
                  title="Clear chat"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white hover:bg-opacity-20 p-1 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && !isLoadingPreferences && (
                <div className="text-center text-gray-500 py-8">
                  <Sparkles className="w-12 h-12 mx-auto mb-3 text-blue-500" />
                  <p className="text-sm">Hi! I'm Ghumakkad, your AI travel assistant for India! 🇮🇳</p>
                  <p className="text-xs mt-2">Ask me anything about travel planning, destinations, or get personalized recommendations!</p>
                </div>
              )}

              {isLoadingPreferences && (
                <div className="text-center text-gray-500 py-8">
                  <div className="spinner mx-auto mb-3"></div>
                  <p className="text-sm">Loading your personalized recommendations...</p>
                </div>
              )}

              {/* Personalized Recommendations */}
              {personalizedData && personalizedData.recommendations && messages.length === 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2 text-blue-500" />
                    Personalized Recommendations
                  </h4>
                  <div className="space-y-2">
                    {personalizedData.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-gray-700">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type === 'bot' && (
                        <Bot className="w-4 h-4 mt-1 text-blue-500 flex-shrink-0" />
                      )}
                      {message.type === 'user' && (
                        <User className="w-4 h-4 mt-1 text-white flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 text-gray-800 p-3 rounded-2xl max-w-[80%]">
                    <div className="flex items-center space-x-2">
                      <Bot className="w-4 h-4 text-blue-500" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {messages.length === 0 && (
              <div className="p-4 border-t">
                <p className="text-xs text-gray-500 mb-2">
                  {personalizedData ? 'Personalized suggestions:' : 'Quick actions:'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {getQuickActions().map((action, index) => (
                    <button
                      key={index}
                      onClick={() => setInputMessage(action.action)}
                      className="flex items-center space-x-2 p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <action.icon className="w-3 h-3 text-blue-500" />
                      <span>{action.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about travel..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  disabled={isTyping}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isTyping ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
