// Test script to verify personalized chatbot recommendations
const { GeminiService } = require('./src/services/geminiService');

async function testPersonalizedRecommendations() {
  console.log('🧪 Testing Personalized Chatbot Recommendations...\n');

  try {
    // Test 1: Test with user preferences
    console.log('1️⃣ Testing with user preferences...');
    const testPreferences = {
      dietaryRestrictions: ['Vegetarian', 'Gluten-free'],
      accommodationPreference: 'Luxury Hotel',
      roomFeatures: ['Sea view', 'Jacuzzi'],
      preferredActivities: ['Beaches', 'Relaxation', 'Spa & wellness'],
      activityLevel: 'Low (light walking)',
      naturalLanguagePreferences: 'I love luxury beach resorts with spa facilities and vegetarian food'
    };

    const personalized = await GeminiService.generatePersonalizedRecommendations(testPreferences);
    console.log('✅ Personalized recommendations generated:', personalized ? 'PASSED' : 'FAILED');
    
    if (personalized) {
      console.log('   Greeting:', personalized.greeting);
      console.log('   Recommendations count:', personalized.recommendations?.length || 0);
      console.log('   Quick actions count:', personalized.quickActions?.length || 0);
      console.log('   Sample recommendation:', personalized.recommendations?.[0] || 'None');
    }
    console.log('');

    // Test 2: Test with minimal preferences
    console.log('2️⃣ Testing with minimal preferences...');
    const minimalPreferences = {
      dietaryRestrictions: [],
      accommodationPreference: '',
      preferredActivities: []
    };

    const minimalPersonalized = await GeminiService.generatePersonalizedRecommendations(minimalPreferences);
    console.log('✅ Minimal preferences handled:', minimalPersonalized ? 'PASSED' : 'FAILED');
    
    if (minimalPersonalized) {
      console.log('   Greeting:', minimalPersonalized.greeting);
      console.log('   Uses fallback recommendations:', minimalPersonalized.recommendations?.length > 0 ? 'YES' : 'NO');
    }
    console.log('');

    // Test 3: Test fallback recommendations
    console.log('3️⃣ Testing fallback recommendations...');
    const fallback = GeminiService.getFallbackRecommendations(testPreferences);
    console.log('✅ Fallback recommendations:', fallback ? 'PASSED' : 'FAILED');
    
    if (fallback) {
      console.log('   Fallback greeting:', fallback.greeting);
      console.log('   Fallback recommendations count:', fallback.recommendations?.length || 0);
    }
    console.log('');

    console.log('🎉 Personalized chatbot recommendations test completed!');
    console.log('📊 If all tests show PASSED, the chatbot should show personalized content');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    console.log('');
    console.log('💡 Make sure the Gemini API key is configured correctly');
  }
}

// Run the test
testPersonalizedRecommendations();
