
export enum PetType {
  DOG = 'DOG',
  CAT = 'CAT',
  OTHER = 'OTHER'
}

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  breed: string;
  age: string;
  gender: '公' | '母';
  weight?: string;
  color?: string;
  energy?: string;
  tags: string[];
  description: string;
  imageUrl: string;
  thumbnails: string[];
  location: string;
  shelter: string;
  healthRecords: string[];
  requirements: string[];
  ownerId?: string;
}

export interface Application {
  id: string;
  petId: string;
  petName: string;
  petBreed: string;
  shelterName: string;
  status: '审核中' | '面试中' | '家访中' | '已完成' | '待处理';
  step: number; // 1 to 4
  updatedAt: string;
  imageUrl: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface User {
  id: string;
  username: string;
  created_at: string;
}
