import React from 'react';
import { Person } from '../types';
import { Search, X, User, GraduationCap, Ghost, Briefcase } from 'lucide-react';

interface PersonListProps {
  people: Person[];
  isOpen: boolean;
  onClose: () => void;
  onSelectPerson: (personId: string) => void;
}

const PersonList: React.FC<PersonListProps> = ({ people, isOpen, onClose, onSelectPerson }) => {
  if (!isOpen) return null;

  const getIcon = (role: Person['role']) => {
    switch (role) {
      case 'Professor': return <GraduationCap size={16} />;
      case 'Ghost': return <Ghost size={16} />;
      case 'Staff': return <Briefcase size={16} />;
      default: return <User size={16} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 pointer-events-none">
      <div className="bg-parchment-100 w-full max-w-sm rounded shadow-2xl border border-parchment-500 pointer-events-auto flex flex-col max-h-[70vh] paper-texture animate-fade-in">
        
        <div className="p-4 border-b border-parchment-400 flex justify-between items-center bg-parchment-200/50">
          <h3 className="font-cinzel font-bold text-lg text-parchment-900">Locate</h3>
          <button onClick={onClose} className="text-parchment-800 hover:text-red-800 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto p-2 space-y-2">
          {people.map(person => (
            <button
              key={person.id}
              onClick={() => {
                onSelectPerson(person.id);
                onClose();
              }}
              className="w-full text-left p-3 rounded hover:bg-parchment-300 transition-colors flex items-center gap-3 border border-transparent hover:border-parchment-400 group"
            >
              <div className={`p-2 rounded-full ${person.isUser ? 'bg-parchment-800 text-parchment-100' : 'bg-parchment-200 text-parchment-800'}`}>
                {getIcon(person.role)}
              </div>
              <div>
                <p className="font-cinzel font-bold text-parchment-900 text-sm group-hover:text-ink">{person.name} {person.isUser && '(You)'}</p>
                <p className="font-hand text-xs text-parchment-700 opacity-80">{person.status}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PersonList;