import { Pet, PetType, Application, Message, User } from './types';

const API_BASE_URL = '/api'; // Using proxy in Vite

// Helper to convert snake_case DB response to camelCase frontend type
const mapPetFromDB = (data: any): Pet => ({
  id: data.id,
  name: data.name,
  type: data.type as PetType,
  breed: data.breed,
  age: data.age,
  gender: data.gender,
  weight: data.weight,
  color: data.color,
  energy: data.energy,
  tags: data.tags || [],
  description: data.description,
  imageUrl: data.image_url,
  thumbnails: data.thumbnails || [],
  location: data.location,
  shelter: data.shelter,
  healthRecords: data.health_records || [],
  requirements: data.requirements || [],
  ownerId: data.owner_id
});

const mapApplicationFromDB = (data: any): Application => ({
  id: data.id,
  petId: data.pet_id,
  petName: data.petName, // Joined field
  petBreed: data.petBreed, // Joined field
  shelterName: data.shelterName, // Joined field
  status: data.status,
  step: data.step,
  updatedAt: data.updated_at,
  imageUrl: data.imageUrl // Joined field
});

const getHeaders = (contentType = 'application/json'): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': contentType,
  };
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user && user.id) {
        headers['x-user-id'] = user.id;
      }
    } catch (e) {
      console.error('Error parsing user from localStorage', e);
    }
  }
  return headers;
};

export const api = {
  // Auth
  register: async (username: string, password: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      const text = await response.text();
      try {
        const error = JSON.parse(text);
        throw new Error(error.error || 'Registration failed');
      } catch (e) {
        console.error('Registration Error Response:', text);
        throw new Error(`Registration failed: Server returned ${response.status} ${response.statusText} (${text.substring(0, 30)}...)`);
      }
    }
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Registration Invalid Content-Type:', contentType, text);
      throw new Error(`Registration failed: Expected JSON but got ${contentType}`);
    }
    
    return await response.json();
  },

  login: async (username: string, password: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      const text = await response.text();
      try {
        const error = JSON.parse(text);
        throw new Error(error.error || 'Login failed');
      } catch (e) {
        console.error('Login Error Response:', text);
        throw new Error(`Login failed: Server returned ${response.status} ${response.statusText} (${text.substring(0, 30)}...)`);
      }
    }

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Login Invalid Content-Type:', contentType, text);
      throw new Error(`Login failed: Expected JSON but got ${contentType}`);
    }

    return await response.json();
  },

  // Get all pets
  getPets: async (type?: PetType, my?: boolean): Promise<Pet[]> => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (my) params.append('my', 'true');

    const response = await fetch(`${API_BASE_URL}/pets?${params.toString()}`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch pets');
    const data = await response.json();
    return data.map(mapPetFromDB);
  },

  // Get single pet
  getPetById: async (id: string): Promise<Pet> => {
    const response = await fetch(`${API_BASE_URL}/pets/${id}`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch pet');
    const data = await response.json();
    return mapPetFromDB(data);
  },

  // Create application
  createApplication: async (applicationData: any): Promise<Application> => {
    // Convert camelCase to snake_case for DB
    const dbPayload = {
      pet_id: applicationData.petId,
      status: '审核中',
      step: 1,
      home_type: applicationData.homeType,
      has_fence: applicationData.hasFence,
      has_balcony: applicationData.hasBalcony,
      adults: applicationData.adults,
      children: applicationData.children,
      has_experience: applicationData.hasExperience,
      challenges: applicationData.challenges,
      daily_exercise: applicationData.dailyExercise,
      home_alone_plan: applicationData.homeAlonePlan
    };

    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(dbPayload),
    });

    if (!response.ok) throw new Error('Failed to create application');
    const data = await response.json();
    // Return partial application object as full details (joined) aren't available yet
    return {
      id: data.id,
      petId: data.pet_id,
      status: data.status,
      step: data.step,
      updatedAt: data.created_at,
      petName: '', // These would be fetched on dashboard refresh
      petBreed: '',
      shelterName: '',
      imageUrl: ''
    };
  },

  // Create new pet
  createPet: async (petData: Partial<Pet>): Promise<Pet> => {
    // Convert camelCase to snake_case for DB
    const dbData = {
      name: petData.name,
      type: petData.type,
      breed: petData.breed,
      age: petData.age,
      gender: petData.gender,
      weight: petData.weight,
      color: petData.color,
      energy: petData.energy,
      tags: petData.tags,
      description: petData.description,
      image_url: petData.imageUrl,
      thumbnails: petData.thumbnails,
      location: petData.location,
      shelter: petData.shelter,
      health_records: petData.healthRecords,
      requirements: petData.requirements,
    };

    const response = await fetch(`${API_BASE_URL}/pets`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(dbData),
    });
    if (!response.ok) throw new Error('Failed to create pet');
    const data = await response.json();
    return mapPetFromDB(data);
  },

  // Update pet
  updatePet: async (id: string, petData: Partial<Pet>): Promise<Pet> => {
    // Convert camelCase to snake_case for DB
    const dbData = {
      name: petData.name,
      type: petData.type,
      breed: petData.breed,
      age: petData.age,
      gender: petData.gender,
      weight: petData.weight,
      color: petData.color,
      energy: petData.energy,
      tags: petData.tags,
      description: petData.description,
      image_url: petData.imageUrl,
      thumbnails: petData.thumbnails,
      location: petData.location,
      shelter: petData.shelter,
      health_records: petData.healthRecords,
      requirements: petData.requirements,
    };

    const response = await fetch(`${API_BASE_URL}/pets/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(dbData),
    });
    if (!response.ok) throw new Error('Failed to update pet');
    const data = await response.json();
    return mapPetFromDB(data);
  },

  // Delete pet
  deletePet: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/pets/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!response.ok) {
       const error = await response.json();
       throw new Error(error.error || 'Failed to delete pet');
    }
  },


  // Get applications
  getApplications: async (): Promise<Application[]> => {
    const response = await fetch(`${API_BASE_URL}/applications`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch applications');
    const data = await response.json();
    return data.map(mapApplicationFromDB);
  },

  // Get messages
  getMessages: async (): Promise<Message[]> => {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch messages');
    return await response.json();
  },

  // Send message
  sendMessage: async (content: string, receiverId?: string): Promise<Message> => {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content, receiverId }),
    });
    if (!response.ok) throw new Error('Failed to send message');
    return await response.json();
  },

  // Mark message as read
  markMessageRead: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/messages/${id}/read`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to mark message read');
  },

  // Get unread count
  getUnreadCount: async (): Promise<number> => {
    try {
      const messages = await api.getMessages();
      return messages.filter(m => !m.read && m.sender_id !== 'user').length;
    } catch (e) {
      return 0;
    }
  }
};
