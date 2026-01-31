
const supabase = require('./server/db');

async function checkTable() {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error accessing messages table:', error);
    } else {
      console.log('Messages table exists. Data:', data);
    }
  } catch (err) {
    console.error('Exception:', err);
  }
}

checkTable();
