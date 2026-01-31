const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const OWNERS_FILE = path.join(__dirname, 'pet_owners.json');

const readJson = (file) => {
  try {
    if (!fs.existsSync(file)) return {};
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    return {};
  }
};

const writeJson = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${file}:`, err);
  }
};

async function deleteTestPets() {
  const owners = readJson(OWNERS_FILE);
  const testNames = ['test', '测试', 'demo', 'example'];
  
  try {
    const { data: pets, error } = await supabase
      .from('pets')
      .select('id, name');

    if (error) throw error;

    const toDelete = pets.filter(p => 
      testNames.some(t => p.name.toLowerCase().includes(t))
    );

    console.log(`Found ${toDelete.length} test pets to delete.`);

    for (const pet of toDelete) {
      console.log(`Deleting pet: ${pet.name} (${pet.id})`);
      
      const { error: delError } = await supabase
        .from('pets')
        .delete()
        .eq('id', pet.id);

      if (delError) {
        console.error(`Failed to delete ${pet.id}:`, delError);
      } else {
        if (owners[pet.id]) {
          delete owners[pet.id];
        }
      }
    }

    writeJson(OWNERS_FILE, owners);
    console.log('Cleanup complete.');

  } catch (err) {
    console.error('Error:', err);
  }
}

deleteTestPets();