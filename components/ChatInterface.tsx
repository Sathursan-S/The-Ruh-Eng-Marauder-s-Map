import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Send, X } from 'lucide-react';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isOpen, onClose, isLoading }) => {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="w-full max-w-md bg-parchment-100 shadow-[0_-5px_20px_rgba(0,0,0,0.4)] rounded-t-xl overflow-hidden flex flex-col pointer-events-auto transform transition-transform duration-300" style={{ height: '60vh' }}>
        
        {/* Header */}
        <div className="bg-parchment-300 p-3 flex justify-between items-center border-b border-parchment-600/30">
          <span className="font-cinzel font-bold text-parchment-900">Mischief Maker</span>
          <button onClick={onClose} className="text-parchment-900 hover:text-red-800">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-parchment-100 relative">
          <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none" />
          
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`relative max-w-[85%] p-3 rounded-lg font-hand text-lg leading-snug shadow-sm border border-parchment-400/20 ${
                msg.sender === 'User' 
                  ? 'ml-auto bg-parchment-300 text-parchment-900 rounded-tr-none' 
                  : 'mr-auto bg-parchment-50 text-ink rounded-tl-none'
              }`}
            >
              <p>{msg.text}</p>
              <span className="text-[10px] font-sans opacity-40 mt-1 block text-right">
                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
          ))}
          
          {isLoading && (
            <div className="mr-auto bg-parchment-50 text-ink p-3 rounded-lg rounded-tl-none animate-pulse font-hand">
              ... consulting the ink ...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-3 bg-parchment-200 border-t border-parchment-400/30 flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask the map..."
            className="flex-1 bg-parchment-50 border border-parchment-400 rounded px-3 py-2 font-hand text-lg focus:outline-none focus:border-parchment-700 text-ink placeholder-parchment-600/50"
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="bg-parchment-800 text-parchment-100 p-2 rounded hover:bg-parchment-900 disabled:opacity-50 transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
