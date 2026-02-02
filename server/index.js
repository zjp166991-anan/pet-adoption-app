const express = require('express');
const cors = require('cors');
const supabase = require('./db');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Create uploads directory if it doesn't exist
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

app.use(cors());
app.use(express.json());
// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Files for JSON storage
const USERS_FILE = path.join(__dirname, 'users.json');
const OWNERS_FILE = path.join(__dirname, 'pet_owners.json');
const APP_OWNERS_FILE = path.join(__dirname, 'application_owners.json');
const LOCAL_MSGS_FILE = path.join(__dirname, 'local_messages.json');

// Helper to handle async errors
const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Helper for JSON file operations
const readJson = (file) => {
  try {
    if (!fs.existsSync(file)) {
      if (file === USERS_FILE) return [];
      if (file === OWNERS_FILE) return {};
      if (file === APP_OWNERS_FILE) return {};
      if (file === LOCAL_MSGS_FILE) return [];
      return [];
    }
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`Error reading ${file}:`, err);
    return (file === OWNERS_FILE || file === APP_OWNERS_FILE) ? {} : [];
  }
};

const writeJson = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${file}:`, err);
  }
};

// --- Upload Route ---
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  // Construct URL for the uploaded file
  // Assuming the server is reachable via the same host/port for now, or use a configured base URL
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  
  res.json({ url: fileUrl });
});

// --- Auth Routes ---

app.post('/api/auth/register', (req, res) => {
  try {
    console.log('Register attempt:', req.body);
    const { username, password } = req.body;
    if (!username || !password) {
      console.log('Register missing fields');
      return res.status(400).json({ error: 'Missing fields' });
    }
    
    const users = readJson(USERS_FILE);
    
    if (!Array.isArray(users)) {
      console.error('Users file is not an array:', users);
      return res.status(500).json({ error: 'User data corruption' });
    }

    if (users.find(u => u.username === username)) {
      console.log('Register username exists:', username);
      return res.status(409).json({ error: 'Username already exists' });
    }
    
    const newUser = {
      id: crypto.randomUUID(),
      username,
      password, // Storing plain text for demo simplicity as requested
      created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    writeJson(USERS_FILE, users);
    
    const { password: _, ...userWithoutPass } = newUser;
    console.log('Register successful:', username);
    res.status(201).json(userWithoutPass);
  } catch (err) {
    console.error('Register Route Error:', err);
    res.status(500).json({ error: 'Register Internal Error', details: err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    const { username, password } = req.body;
    if (!username || !password) {
      console.log('Login missing fields');
      return res.status(400).json({ error: 'Username and password required' });
    }

    const users = readJson(USERS_FILE);
    console.log('Users loaded:', users.length);
    
    if (!Array.isArray(users)) {
      console.error('Users file is not an array:', users);
      return res.status(500).json({ error: 'User data corruption' });
    }

    const user = users.find(u => u.username === username && u.password === password);
  
    if (!user) {
      console.log('Login failed: Invalid credentials for', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
  
    const { password: _, ...userWithoutPass } = user;
    console.log('Login successful:', username);
    res.json(userWithoutPass);
  } catch (err) {
    console.error('Login Route Error:', err);
    res.status(500).json({ error: 'Login Internal Error', details: err.message });
  }
});

// --- Pet Routes ---

// GET /api/pets - Get all pets (optional filter by type or my pets)
app.get('/api/pets', asyncHandler(async (req, res) => {
  const { type, my } = req.query;
  const requestUserId = req.headers['x-user-id'];

  let query = supabase.from('pets').select('*');
  
  if (type) {
    query = query.eq('type', type);
  }
  
  const { data, error } = await query;
  if (error) throw error;

  // Merge with ownership data
  const owners = readJson(OWNERS_FILE);
  let result = data.map(pet => ({
    ...pet,
    owner_id: owners[pet.id] || null
  }));

  if (my === 'true') {
    if (!requestUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    result = result.filter(pet => pet.owner_id === requestUserId);
  }
  
  res.json(result);
}));

// POST /api/pets - Create new pet
app.post('/api/pets', asyncHandler(async (req, res) => {
  const petData = req.body;
  const requestUserId = req.headers['x-user-id'];

  console.log('Received pet data:', JSON.stringify(petData, null, 2));
  
  // Basic validation
  if (!petData.name || !petData.type) {
    return res.status(400).json({ error: 'Name and type are required' });
  }

  const { data, error } = await supabase
    .from('pets')
    .insert([petData])
    .select()
    .single();
    
  if (error) {
    console.error('Supabase insert error:', error);
    throw error;
  }

  // Record ownership if user is logged in
  if (requestUserId) {
    const owners = readJson(OWNERS_FILE);
    owners[data.id] = requestUserId;
    writeJson(OWNERS_FILE, owners);
  }

  res.status(201).json(data);
}));

// PUT /api/pets/:id - Update pet
app.put('/api/pets/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const petData = req.body;
  const requestUserId = req.headers['x-user-id'];

  console.log('Updating pet:', id, 'Request User:', requestUserId);
  console.log('Update Payload:', JSON.stringify(petData));

  const owners = readJson(OWNERS_FILE);
  const ownerId = owners[id];

  if (!ownerId && !requestUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
  }

  if (ownerId && ownerId !== requestUserId) {
    return res.status(403).json({ error: 'Unauthorized: You are not the owner of this pet' });
  }

  // Remove fields that shouldn't be updated directly or are handled otherwise
  delete petData.id;
  delete petData.created_at;
  delete petData.owner_id; // Keep original owner

  const { data, error } = await supabase
    .from('pets')
    .update(petData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Supabase update error:', error);
    throw error;
  }
  
  console.log('Supabase update result:', data);

  if (!data) {
     console.warn('Update successful but no data returned');
     // Return empty object or fetch fresh data
     return res.json({});
  }

  res.json(data);
}));

// GET /api/pets/:id - Get pet details
app.get('/api/pets/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('id', id)
    .single();
    
  if (error) throw error;
  if (!data) return res.status(404).json({ error: 'Pet not found' });
  
  res.json(data);
}));

// DELETE /api/pets/:id - Delete pet
app.delete('/api/pets/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const requestUserId = req.headers['x-user-id'];
  
  console.log('Deleting pet:', id, 'Request User:', requestUserId);
  
  const owners = readJson(OWNERS_FILE);
  const ownerId = owners[id];
  
  if (ownerId) {
    if (ownerId !== requestUserId) {
      return res.status(403).json({ error: 'Unauthorized: You are not the owner of this pet' });
    }
    delete owners[id];
    writeJson(OWNERS_FILE, owners);
  } else {
    // For legacy/unowned pets, require login at least to prevent public vandalism
    if (!requestUserId) {
         return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  const { error } = await supabase
    .from('pets')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Supabase delete error:', error);
    throw error;
  }
  
  res.status(204).send();
}));

// --- Application Routes ---

// POST /api/applications - Create adoption application
app.post('/api/applications', asyncHandler(async (req, res) => {
  const applicationData = req.body;
  const requestUserId = req.headers['x-user-id'];
  
  if (!applicationData.pet_id) {
    return res.status(400).json({ error: 'pet_id is required' });
  }

  const { data, error } = await supabase
    .from('applications')
    .insert([applicationData])
    .select()
    .single();
    
  if (error) throw error;
  
  // Record ownership if user is logged in
  if (requestUserId) {
    const appOwners = readJson(APP_OWNERS_FILE);
    appOwners[data.id] = requestUserId;
    writeJson(APP_OWNERS_FILE, appOwners);
  }
  
  res.status(201).json(data);
}));

// GET /api/applications - Get all applications
app.get('/api/applications', asyncHandler(async (req, res) => {
  const requestUserId = req.headers['x-user-id'];
  
  const { data, error } = await supabase
    .from('applications')
    .select(`*, pets (name, breed, image_url, shelter)`)
    .order('created_at', { ascending: false });
    
  if (error) throw error;
  
  let filteredData = data;
  
  // Filter by user ownership if user is logged in
  if (requestUserId) {
    const appOwners = readJson(APP_OWNERS_FILE);
    filteredData = data.filter(app => appOwners[app.id] === requestUserId);
  } else {
    // If not logged in (or legacy behavior), show empty or all?
    // User requested "Why does every account see 5 applications?" implying they want separation.
    // If not logged in, we should probably show nothing or just what's in localStorage (handled by frontend usually).
    // But since this is a protected-like view, we'll return empty if no user ID provided, 
    // OR we could return all if we want to support legacy behavior (but that causes the bug).
    // Let's assume if no user ID, return empty array to avoid confusion.
    filteredData = [];
  }
  
  const formattedData = filteredData.map(app => ({
    ...app,
    petName: app.pets?.name,
    petBreed: app.pets?.breed,
    imageUrl: app.pets?.image_url,
    shelterName: app.pets?.shelter
  }));
  
  res.json(formattedData);
}));

// --- Message Routes (Mock/Local) ---

app.get('/api/messages', asyncHandler(async (req, res) => {
  const userId = 'user'; // Mock
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.warn('Database error, using local storage:', err.message);
    res.json(readJson(LOCAL_MSGS_FILE));
  }
}));

app.post('/api/messages', asyncHandler(async (req, res) => {
  const { content, receiverId } = req.body;
  const senderId = 'user'; // Mock
  
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        sender_id: senderId,
        receiver_id: receiverId || 'admin',
        content
      }])
      .select()
      .single();
      
    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.warn('Database error, using local storage:', err.message);
    
    let localMessages = readJson(LOCAL_MSGS_FILE);
    const newMessage = {
      id: `mock-${Date.now()}`,
      sender_id: senderId,
      receiver_id: receiverId || 'admin',
      content,
      read: false,
      created_at: new Date().toISOString()
    };
    
    localMessages.unshift(newMessage);
    writeJson(LOCAL_MSGS_FILE, localMessages);
    
    // Auto-reply
    setTimeout(() => {
      localMessages = readJson(LOCAL_MSGS_FILE);
      const reply = {
        id: `mock-reply-${Date.now()}`,
        sender_id: 'admin',
        receiver_id: 'user',
        content: `[自动回复] 我们已收到您的消息：“${content}”。工作人员稍后会联系您！`,
        read: false,
        created_at: new Date().toISOString()
      };
      localMessages.unshift(reply);
      writeJson(LOCAL_MSGS_FILE, localMessages);
    }, 1000);
    
    res.status(201).json(newMessage);
  }
}));

app.patch('/api/messages/:id/read', asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    let localMessages = readJson(LOCAL_MSGS_FILE);
    const msg = localMessages.find(m => m.id === id);
    if (msg) {
      msg.read = true;
      writeJson(LOCAL_MSGS_FILE, localMessages);
      res.json(msg);
    } else {
      res.status(404).json({ error: 'Message not found' });
    }
  }
}));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
