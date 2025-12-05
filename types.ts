export interface Coordinate {
  lat: number;
  lng: number;
}

export interface Person {
  id: string;
  name: string;
  role: 'Student' | 'Professor' | 'Ghost' | 'Staff';
  location: Coordinate;
  currentRoomId: string;
  status: string; // e.g., "Walking", "Teaching", "Plotting"
  path: Coordinate[]; // Waypoints they are moving towards
  avatar?: string;
  isUser?: boolean; // Flag to identify the real user
}

export interface Room {
  id: string;
  name: string;
  description: string;
  coordinates: Coordinate; // Center point
  type: 'Classroom' | 'Hall' | 'Dorm' | 'Office' | 'Secret';
  occupants: string[]; // IDs of people currently inside
}

export interface ChatMessage {
  id: string;
  sender: 'User' | 'Map';
  text: string;
  timestamp: Date;
}

export enum MapState {
  LOCKED = 'LOCKED',
  UNLOCKING = 'UNLOCKING',
  ACTIVE = 'ACTIVE',
  CLOSING = 'CLOSING'
}
