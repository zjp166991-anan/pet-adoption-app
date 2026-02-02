
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function checkConnection() {
  console.log('Testing Supabase Connection...');
  try {
    const { data, error } = await supabase.from('pets').select('count', { count: 'exact', head: true });
    if (error) {
      console.error('Supabase Error:', error);
    } else {
      console.log('Supabase Connection Successful! Pet count:', data); // data might be null with head:true, but count is in count property if requested? 
      // Actually with head:true, data is null, count is in count.
      // Let's just select one pet.
    }
    
    const { data: pets, error: petsError } = await supabase.from('pets').select('id, name').limit(1);
    if (petsError) {
        console.error('Select Pets Error:', petsError);
    } else {
        console.log('Fetched Pets:', pets);
    }
    
  } catch (err) {
    console.error('Unexpected Error:', err);
  }
}

checkConnection();
