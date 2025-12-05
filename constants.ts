import { Person, Room } from './types';

export const UNIVERSITY_NAME = "Faculty of Engineering, University of Ruhuna";

// Real Coordinates for Hapugala, Galle
export const ROOMS: Room[] = [
  {
    id: 'civil_complex',
    name: 'Civil Engineering Complex',
    description: 'The heart of structures and hydraulics.',
    coordinates: { lat: 6.0798, lng: 80.1915 },
    type: 'Classroom',
    occupants: []
  },
  {
    id: 'isg_department',
    name: 'ISG Department',
    description: 'Interdisciplinary Studies. Beware of pop quizzes.',
    coordinates: { lat: 6.0805, lng: 80.1902 },
    type: 'Classroom',
    occupants: []
  },
  {
    id: 'admin_building',
    name: 'Administration',
    description: 'Where the Dean resides. Tread lightly.',
    coordinates: { lat: 6.0812, lng: 80.1910 },
    type: 'Office',
    occupants: []
  },
  {
    id: 'canteen',
    name: 'Main Canteen',
    description: 'The smell of curry and procrastination.',
    coordinates: { lat: 6.0785, lng: 80.1908 },
    type: 'Hall',
    occupants: []
  },
  {
    id: 'library',
    name: 'The Library',
    description: 'Silence is golden. Knowledge is power.',
    coordinates: { lat: 6.0800, lng: 80.1895 },
    type: 'Classroom',
    occupants: []
  },
  {
    id: 'electrical_dept',
    name: 'Electrical Dept',
    description: 'High voltage area. Sparks fly here.',
    coordinates: { lat: 6.0792, lng: 80.1920 },
    type: 'Classroom',
    occupants: []
  }
];

// Initial mock people starting at real locations
export const INITIAL_PEOPLE: Person[] = [
  {
    id: 'user_me',
    name: 'You',
    role: 'Student',
    location: { lat: 6.0798, lng: 80.1915 }, // Starts at Civil
    currentRoomId: 'civil_complex',
    status: 'Exploring',
    path: [],
    isUser: true
  },
  {
    id: 'lecturer_kamal',
    name: 'Dr. Perera',
    role: 'Professor',
    location: { lat: 6.0812, lng: 80.1910 },
    currentRoomId: 'admin_building',
    status: 'Marking Papers',
    path: [{ lat: 6.0812, lng: 80.1910 }, { lat: 6.0805, lng: 80.1902 }], // Admin to ISG
  },
  {
    id: 'student_amara',
    name: 'Amara',
    role: 'Student',
    location: { lat: 6.0785, lng: 80.1908 },
    currentRoomId: 'canteen',
    status: 'Having Tea',
    path: [{ lat: 6.0785, lng: 80.1908 }, { lat: 6.0798, lng: 80.1915 }], // Canteen to Civil
  },
  {
    id: 'ghost_baron',
    name: 'The Bloody Baron',
    role: 'Ghost',
    location: { lat: 6.0800, lng: 80.1895 },
    currentRoomId: 'library',
    status: 'Haunting the stacks',
    path: [{ lat: 6.0800, lng: 80.1895 }, { lat: 6.0792, lng: 80.1920 }, { lat: 6.0805, lng: 80.1902 }],
  }
];
