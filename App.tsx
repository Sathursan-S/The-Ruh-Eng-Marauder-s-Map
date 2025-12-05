import React, { useState, useEffect } from 'react';
import { MapState, Person, Room, ChatMessage, Coordinate } from './types';
import { INITIAL_PEOPLE, ROOMS } from './constants';
import IntroOverlay from './components/IntroOverlay';
import MapCanvas from './components/MapCanvas';
import ChatInterface from './components/ChatInterface';
import PersonList from './components/PersonList';
import { generateMapResponse, generateRoomSecret } from './services/geminiService';
import { MessageSquare, XCircle, Search, AlertTriangle } from 'lucide-react';

// Main App
const App: React.FC = () => {
  const [mapState, setMapState] = useState<MapState>(MapState.LOCKED);
  const [people, setPeople] = useState<Person[]>(INITIAL_PEOPLE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  // UI States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomSecret, setRoomSecret] = useState<string>('');
  const [userCoords, setUserCoords] = useState<Coordinate | null>(null);
  const [currentUser, setCurrentUser] = useState<string>('You');
  const [focusedPersonId, setFocusedPersonId] = useState<string | null>(null);

  // 1. Real GPS Tracking
  useEffect(() => {
    if (mapState === MapState.ACTIVE && 'geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setGpsError(null);
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserCoords(newLocation);
          
          // Update the "You" person in the array
          setPeople(prev => prev.map(p => 
            p.isUser ? { ...p, location: newLocation } : p
          ));
        },
        (error) => {
          console.error("Error watching position:", error);
          if (error.code === 1) setGpsError("Permission Denied");
          else if (error.code === 2) setGpsError("Position Unavailable");
          else setGpsError("GPS Signal Lost");
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
      
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [mapState]);

  // 2. Simulation loop for OTHER people movement
  useEffect(() => {
    if (mapState !== MapState.ACTIVE) return;

    const interval = setInterval(() => {
      setPeople(currentPeople => 
        currentPeople.map(person => {
          if (person.isUser) return person; // Don't simulate the user, use GPS
          if (person.path.length === 0) return person;
          
          // Move towards first point in path
          const target = person.path[0];
          const speed = 0.00003; // Approx speed in degrees for walking
          
          const dx = target.lat - person.location.lat;
          const dy = target.lng - person.location.lng;
          const dist = Math.sqrt(dx*dx + dy*dy);

          if (dist < speed) {
            // Arrived at waypoint
            const newPath = person.path.slice(1);
            return { 
              ...person, 
              location: target, 
              path: newPath.length === 0 ? [...INITIAL_PEOPLE.find(p => p.id === person.id)!.path].reverse() : newPath
            };
          }

          // Move
          return {
            ...person,
            location: {
              lat: person.location.lat + (dx/dist) * speed,
              lng: person.location.lng + (dy/dist) * speed
            }
          };
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [mapState]);

  const handleUnlock = (username: string) => {
    setCurrentUser(username);
    // Update the user person's name immediately
    setPeople(prev => prev.map(p => p.isUser ? { ...p, name: username } : p));
    
    setMapState(MapState.UNLOCKING);
    // Simulate ink spreading effect
    setTimeout(() => {
      setMapState(MapState.ACTIVE);
      // Initial greeting
      setMessages([{
        id: 'init',
        sender: 'Map',
        text: `The Faculty of Engineering reveals its secrets to you, ${username}...`,
        timestamp: new Date()
      }]);
    }, 1500);
  };

  const handleLock = () => {
    setMapState(MapState.CLOSING);
    setTimeout(() => {
      setMapState(MapState.LOCKED);
      setMessages([]);
      setPeople(INITIAL_PEOPLE); // Reset logic
      setFocusedPersonId(null);
    }, 1000);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'User',
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);

    // Call Gemini
    const responseText = await generateMapResponse(text, { people, rooms: ROOMS });

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'Map',
      text: responseText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, botMsg]);
    setIsChatLoading(false);
  };

  const handleRoomClick = async (room: Room) => {
    setSelectedRoom(room);
    setRoomSecret('Consulting the spirits...');
    const secret = await generateRoomSecret(room.name);
    setRoomSecret(secret);
  };

  const handleLocatePerson = (personId: string) => {
    setFocusedPersonId(personId);
    // Clear focus after animation trigger so it can be re-triggered
    setTimeout(() => setFocusedPersonId(null), 1000);
  };

  return (
    <div className="w-full h-screen overflow-hidden font-sans text-parchment-900 bg-[#2a1a15]">
      
      {/* State: LOCKED */}
      {mapState === MapState.LOCKED && (
        <IntroOverlay onUnlock={handleUnlock} />
      )}

      {/* State: UNLOCKING / ACTIVE */}
      {(mapState === MapState.UNLOCKING || mapState === MapState.ACTIVE || mapState === MapState.CLOSING) && (
        <div className={`relative w-full h-full transition-opacity duration-1000 ${mapState === MapState.CLOSING ? 'opacity-0' : 'opacity-100'}`}>
          
          <MapCanvas 
            people={people} 
            onRoomClick={handleRoomClick} 
            userLocation={userCoords}
            focusedPersonId={focusedPersonId}
          />

          {/* GPS Error Banner */}
          {gpsError && (
             <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-red-900/90 text-red-100 px-4 py-2 rounded-full shadow-lg flex items-center gap-2 z-30 pointer-events-none animate-pulse">
               <AlertTriangle size={16} />
               <span className="text-xs font-cinzel tracking-widest">{gpsError}</span>
             </div>
          )}

          {/* UI Controls - Top Bar */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-none z-20">
             {/* Header */}
             <div className="bg-parchment-100/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg border border-parchment-500 pointer-events-auto flex flex-col items-start">
               <h1 className="font-cinzel font-bold text-parchment-900 text-lg md:text-xl leading-none">University of Ruhuna</h1>
               <p className="font-hand text-xs md:text-sm text-parchment-700">Faculty of Engineering</p>
             </div>

             <div className="flex gap-2 pointer-events-auto">
                {/* Search Button */}
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="bg-parchment-200 text-parchment-900 w-10 h-10 rounded-lg shadow-lg border border-parchment-600 hover:bg-parchment-300 flex items-center justify-center transition-transform active:scale-95"
                >
                  <Search size={20} />
                </button>

                {/* Mischief Managed Button */}
                <button 
                  onClick={handleLock}
                  className="bg-parchment-800 text-parchment-100 px-3 py-2 rounded-lg shadow-lg font-cinzel text-xs md:text-sm border border-parchment-600 hover:bg-parchment-900 transition-transform active:scale-95 whitespace-nowrap"
                >
                  Mischief Managed
                </button>
             </div>
          </div>

          {/* Search Overlay */}
          <PersonList 
            people={people} 
            isOpen={isSearchOpen} 
            onClose={() => setIsSearchOpen(false)} 
            onSelectPerson={handleLocatePerson}
          />

          {/* Floating Action Button for Chat */}
          <div className="absolute bottom-6 left-6 pointer-events-auto z-30">
            <button
              onClick={() => setIsChatOpen(true)}
              className="w-14 h-14 bg-parchment-700 rounded-full shadow-xl flex items-center justify-center text-parchment-100 border-2 border-parchment-400 hover:bg-parchment-800 transition-all hover:scale-105"
            >
              <MessageSquare size={24} />
            </button>
          </div>

          {/* Chat Interface */}
          <ChatInterface 
            isOpen={isChatOpen} 
            onClose={() => setIsChatOpen(false)}
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isChatLoading}
          />

          {/* Room Detail Modal */}
          {selectedRoom && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedRoom(null)}>
              <div 
                className="bg-parchment-100 w-full max-w-sm p-6 rounded shadow-[0_0_50px_rgba(0,0,0,0.5)] relative paper-texture border-4 border-double border-parchment-800 animate-ink-blot"
                onClick={e => e.stopPropagation()}
              >
                <button 
                  onClick={() => setSelectedRoom(null)}
                  className="absolute top-2 right-2 text-parchment-800 hover:text-red-900"
                >
                  <XCircle size={24} />
                </button>
                
                <h2 className="font-cinzel text-2xl font-bold mb-2 text-parchment-900 text-center border-b border-parchment-800/20 pb-2">{selectedRoom.name}</h2>
                <p className="font-serif italic text-parchment-800 mb-4 text-center text-sm">{selectedRoom.description}</p>
                
                <div className="bg-parchment-200/50 p-4 rounded border border-parchment-400/30">
                  <h3 className="font-cinzel text-xs font-bold uppercase tracking-widest mb-2 text-parchment-600">Secrets Revealed</h3>
                  <p className="font-hand text-xl leading-relaxed text-ink min-h-[60px]">
                    "{roomSecret}"
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default App;