
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function testAuth() {
  const email = `test_${Date.now()}@example.com`;
  const password = 'password123';

  console.log('Testing Supabase Auth Sign Up...');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error('Supabase Auth Error:', error.message);
    // Common error: "Email provider not enabled" or "Signups not allowed"
  } else {
    console.log('Supabase Auth Sign Up Successful!');
    console.log('User ID:', data.user ? data.user.id : 'No user data returned (maybe email confirmation required)');
    
    // Clean up if possible (Supabase admin api needed to delete user usually, so we just leave it)
  }
}

testAuth();
