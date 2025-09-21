// Test script to verify frontend-backend connection
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';

async function testFrontendBackendConnection() {
  console.log('🧪 Testing Frontend-Backend Connection...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing backend health...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Backend health:', healthData.success ? 'PASSED' : 'FAILED');
    console.log('');

    // Test 2: Save preferences (simulating frontend)
    console.log('2️⃣ Testing preferences save (frontend simulation)...');
    const testUserId = 'frontend_test_' + Date.now();
    const testPreferences = {
      userId: testUserId,
      dietaryRestrictions: ['Vegetarian', 'Gluten-free'],
      accommodationPreference: 'Hotel',
      naturalLanguagePreferences: 'I love adventure travel and prefer vegetarian food',
      preferredActivities: ['Hiking', 'Photography', 'Sightseeing']
    };

    const saveResponse = await fetch(`${API_BASE_URL}/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPreferences)
    });
    const saveData = await saveResponse.json();
    console.log('✅ Save preferences:', saveData.success ? 'PASSED' : 'FAILED');
    if (saveData.success) {
      console.log('   User ID:', saveData.data.userId);
      console.log('   Dietary Restrictions:', saveData.data.dietaryRestrictions);
      console.log('   Preferred Activities:', saveData.data.preferredActivities);
    }
    console.log('');

    // Test 3: Get preferences (simulating frontend load)
    console.log('3️⃣ Testing preferences load (frontend simulation)...');
    const getResponse = await fetch(`${API_BASE_URL}/preferences/${testUserId}`);
    const getData = await getResponse.json();
    console.log('✅ Get preferences:', getData.success ? 'PASSED' : 'FAILED');
    if (getData.success) {
      console.log('   Found preferences for user:', getData.data.userId);
      console.log('   Accommodation:', getData.data.accommodationPreference);
      console.log('   Natural Language:', getData.data.naturalLanguagePreferences);
      
      // Test the hasSavedPreferences logic
      const hasPrefs = (
        (getData.data.dietaryRestrictions && getData.data.dietaryRestrictions.length > 0) ||
        getData.data.accommodationPreference ||
        (getData.data.preferredActivities && getData.data.preferredActivities.length > 0) ||
        getData.data.naturalLanguagePreferences
      );
      console.log('   Should show as saved:', hasPrefs ? 'YES' : 'NO');
    }
    console.log('');

    console.log('🎉 Frontend-Backend connection test completed!');
    console.log('📊 If all tests show PASSED, the frontend should work correctly');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    console.log('');
    console.log('💡 Make sure both servers are running:');
    console.log('   Backend: node backend-server.js');
    console.log('   Frontend: npm start');
  }
}

// Run the test
testFrontendBackendConnection();
