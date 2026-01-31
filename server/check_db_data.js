
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
  const { data, error } = await supabase
    .from('pets')
    .select('*');

  if (error) {
    console.error('Error fetching pets:', error);
  } else {
    console.log(`Found ${data.length} pets in database.`);
    data.forEach(pet => {
      console.log(`- [${pet.id}] ${pet.name} (${pet.type})`);
    });
  }
}

checkData();
