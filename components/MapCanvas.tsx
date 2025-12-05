import React, { useRef, useState, useEffect } from 'react';
import { Person, Room, Coordinate } from '../types';
import { ROOMS } from '../constants';
import { Navigation } from 'lucide-react';

interface MapCanvasProps {
  people: Person[];
  onRoomClick: (room: Room) => void;
  userLocation: Coordinate | null;
  focusedPersonId?: string | null;
}

declare global {
  interface Window {
    L: any;
  }
}

const MapCanvas: React.FC<MapCanvasProps> = ({ people, onRoomClick, userLocation, focusedPersonId }) => {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const footprintsRef = useRef<{ [key: string]: any }>({});
  
  // Center of University of Ruhuna Engineering Faculty
  const DEFAULT_CENTER = { lat: 6.0798, lng: 80.1910 };

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    if (window.L) {
      const L = window.L;
      
      // Create map
      const map = L.map(containerRef.current, {
        center: [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
        zoom: 18,
        zoomControl: false,
        attributionControl: false
      });

      // Add Tile Layer (CartoDB Light is good for parchment filtering, or OSM)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Add Room Areas (Polygons/Circles)
      ROOMS.forEach(room => {
        const circle = L.circle([room.coordinates.lat, room.coordinates.lng], {
          color: '#3e2723',
          fillColor: '#854e3c',
          fillOpacity: 0.1,
          radius: 30, // meters
          weight: 1,
          dashArray: '5, 10'
        }).addTo(map);
        
        circle.bindTooltip(
          `<div style="font-family: 'Cinzel', serif; font-weight: bold; color: #3e2723; text-transform: uppercase; font-size: 10px;">${room.name}</div>`,
          { permanent: true, direction: 'center', className: 'bg-transparent border-none shadow-none' }
        );

        circle.on('click', () => onRoomClick(room));
      });

      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update People Markers & Footprints
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;

    people.forEach(person => {
      // 1. Manage Marker (Name tag)
      if (!markersRef.current[person.id]) {
        // Create custom icon for name
        const icon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="relative flex flex-col items-center justify-center -mt-8 transition-all duration-500">
               <div class="bg-parchment-200/90 border border-parchment-800 px-2 py-0.5 rounded shadow-sm whitespace-nowrap">
                 <span class="font-hand font-bold text-xs text-parchment-900">${person.name}</span>
               </div>
               ${person.isUser ? '<div class="w-3 h-3 bg-red-700 rounded-full mt-1 animate-pulse border-2 border-white"></div>' : ''}
            </div>
          `,
          iconSize: [100, 40],
          iconAnchor: [50, 40] // Bottom center
        });

        markersRef.current[person.id] = L.marker([person.location.lat, person.location.lng], { icon }).addTo(mapRef.current);
      } else {
        // Update position
        markersRef.current[person.id].setLatLng([person.location.lat, person.location.lng]);
        
        // Update name HTML if changed (e.g. login)
        const icon = markersRef.current[person.id].options.icon;
        if (!icon.options.html.includes(person.name)) {
             const newIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `
                    <div class="relative flex flex-col items-center justify-center -mt-8 transition-all duration-500">
                    <div class="bg-parchment-200/90 border border-parchment-800 px-2 py-0.5 rounded shadow-sm whitespace-nowrap">
                        <span class="font-hand font-bold text-xs text-parchment-900">${person.name}</span>
                    </div>
                    ${person.isUser ? '<div class="w-3 h-3 bg-red-700 rounded-full mt-1 animate-pulse border-2 border-white"></div>' : ''}
                    </div>
                `,
                iconSize: [100, 40],
                iconAnchor: [50, 40]
            });
            markersRef.current[person.id].setIcon(newIcon);
        }
      }

      // 2. Manage Footprints (Using DivIcon with SVG and Animation Classes)
      if (!footprintsRef.current[person.id]) {
         const footprintIcon = L.divIcon({
            className: 'footprint-icon',
            html: `
              <div class="w-6 h-6 opacity-70 relative">
                <svg class="absolute top-0 left-0 foot-left" viewBox="0 0 20 40" fill="#3e2723" width="10" height="20">
                  <path d="M5,0 C0,0 0,15 2,20 C4,25 0,35 5,40 C10,35 6,25 8,20 C10,15 10,0 5,0 Z" />
                </svg>
                <svg class="absolute top-0 right-0 foot-right" viewBox="0 0 20 40" fill="#3e2723" width="10" height="20">
                  <path d="M15,0 C20,0 20,15 18,20 C16,25 20,35 15,40 C10,35 14,25 12,20 C10,15 10,0 15,0 Z" />
                </svg>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
         });
         footprintsRef.current[person.id] = L.marker([person.location.lat, person.location.lng], { icon: footprintIcon }).addTo(mapRef.current);
      } else {
         // Update position
         footprintsRef.current[person.id].setLatLng([person.location.lat, person.location.lng]);
      }
    });

  }, [people]);

  // Handle Focus on Person
  useEffect(() => {
    if (focusedPersonId && mapRef.current && people) {
      const person = people.find(p => p.id === focusedPersonId);
      if (person) {
        mapRef.current.flyTo([person.location.lat, person.location.lng], 20, {
           duration: 2
        });
      }
    }
  }, [focusedPersonId]);

  // Center on user if requested
  const centerOnUser = () => {
    if (mapRef.current && userLocation) {
      mapRef.current.flyTo([userLocation.lat, userLocation.lng], 19);
    }
  };

  return (
    <div className="relative w-full h-full bg-parchment-200">
      {/* Map Container */}
      <div 
        ref={containerRef} 
        className="w-full h-full z-0"
        style={{ background: '#efe2c8' }} // Fallback
      />

      {/* Decorative Overlay Edges (Vignette) */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_80px_rgba(62,39,35,0.5)] z-10" />
      
      {/* Recenter Button */}
      {userLocation && (
        <button 
          onClick={centerOnUser}
          className="absolute bottom-24 right-4 z-20 bg-parchment-700 text-parchment-100 p-3 rounded-full shadow-lg border-2 border-parchment-300 hover:bg-parchment-800 transition-colors"
        >
          <Navigation size={24} />
        </button>
      )}
    </div>
  );
};

export default MapCanvas;