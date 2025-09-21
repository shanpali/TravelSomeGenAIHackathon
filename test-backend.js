// Simple test script to verify backend API integration
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';

async function testBackend() {
  console.log('🧪 Testing TravelSome Backend API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.success ? 'PASSED' : 'FAILED');
    console.log('   Status:', healthData.data?.status);
    console.log('');

    // Test 2: Save User Preferences
    console.log('2️⃣ Testing save user preferences...');
    const testUserId = 'test_user_' + Date.now();
    const testPreferences = {
      userId: testUserId,
      dietaryRestrictions: ['Vegetarian', 'Gluten-free'],
      accommodationPreference: 'Hotel',
      naturalLanguagePreferences: 'I love adventure travel and prefer vegetarian food'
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
    } else {
      console.log('   Error:', saveData.error);
    }
    console.log('');

    // Test 3: Get User Preferences
    console.log('3️⃣ Testing get user preferences...');
    const getResponse = await fetch(`${API_BASE_URL}/preferences/${testUserId}`);
    const getData = await getResponse.json();
    console.log('✅ Get preferences:', getData.success ? 'PASSED' : 'FAILED');
    if (getData.success) {
      console.log('   Found preferences for user:', getData.data.userId);
      console.log('   Accommodation:', getData.data.accommodationPreference);
    } else {
      console.log('   Error:', getData.error);
    }
    console.log('');

    // Test 4: Update User Preferences
    console.log('4️⃣ Testing update user preferences...');
    const updateData = {
      activityLevel: 'High (lots of walking/hiking)',
      preferredActivities: ['Hiking', 'Photography', 'Sightseeing']
    };

    const updateResponse = await fetch(`${API_BASE_URL}/preferences/${testUserId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const updateResult = await updateResponse.json();
    console.log('✅ Update preferences:', updateResult.success ? 'PASSED' : 'FAILED');
    if (updateResult.success) {
      console.log('   Updated activity level:', updateResult.data.activityLevel);
      console.log('   Updated activities:', updateResult.data.preferredActivities);
    } else {
      console.log('   Error:', updateResult.error);
    }
    console.log('');

    // Test 5: Delete User Preferences
    console.log('5️⃣ Testing delete user preferences...');
    const deleteResponse = await fetch(`${API_BASE_URL}/preferences/${testUserId}`, {
      method: 'DELETE'
    });
    const deleteData = await deleteResponse.json();
    console.log('✅ Delete preferences:', deleteData.success ? 'PASSED' : 'FAILED');
    if (deleteData.success) {
      console.log('   Message:', deleteData.data.message);
    } else {
      console.log('   Error:', deleteData.error);
    }
    console.log('');

    // Test 6: Verify Deletion
    console.log('6️⃣ Testing verify deletion...');
    const verifyResponse = await fetch(`${API_BASE_URL}/preferences/${testUserId}`);
    const verifyData = await verifyResponse.json();
    console.log('✅ Verify deletion:', !verifyData.success ? 'PASSED' : 'FAILED');
    if (!verifyData.success) {
      console.log('   Preferences successfully deleted (404 expected)');
    } else {
      console.log('   Error: Preferences still exist');
    }
    console.log('');

    console.log('🎉 Backend API test completed!');
    console.log('📊 Summary: All tests should show PASSED for a working backend');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    console.log('');
    console.log('💡 Make sure the backend server is running:');
    console.log('   node backend-server.js');
    console.log('   or');
    console.log('   ./start-backend.sh');
  }
}

// Run the test
testBackend();
