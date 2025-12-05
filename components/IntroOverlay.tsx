import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Wand2, User } from 'lucide-react';

interface IntroOverlayProps {
  onUnlock: (username: string) => void;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const IntroOverlay: React.FC<IntroOverlayProps> = ({ onUnlock }) => {
  const [step, setStep] = useState<'login' | 'swear'>('login');
  const [username, setUsername] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  const PASSWORD = "i solemnly swear that i am up to no good";

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.lang = 'en-US';
      recog.interimResults = true;

      recog.onstart = () => setIsListening(true);
      recog.onend = () => setIsListening(false);
      
      recog.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        
        setText(transcript);
        
        if (transcript.toLowerCase().includes('solemnly swear')) {
           checkPassword(transcript);
        }
      };

      recog.onerror = (event: any) => {
        setIsListening(false);
      };

      setRecognition(recog);
    }
  }, [username]); // Re-bind if needed, though recognition instance is stable

  const toggleListening = () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      setText('');
      setError(false);
    }
  };

  const checkPassword = (input: string) => {
    const normalized = input.toLowerCase().trim().replace(/[.,]/g, '');
    if ((normalized.includes("solemnly swear") && normalized.includes("no good")) || normalized === PASSWORD) {
       onUnlock(username);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length > 0) {
      setStep('swear');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = text.toLowerCase().trim().replace(/[.,]/g, '');
    if (normalized === PASSWORD) {
      onUnlock(username);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  const handleQuickUnlock = () => {
    setText(PASSWORD);
    setTimeout(() => onUnlock(username || 'Mischief Maker'), 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1a0f0a] flex flex-col items-center justify-center text-parchment-100 p-8 transition-colors duration-1000">
      
      <div className="max-w-lg text-center space-y-8 animate-fade-in w-full">
        <h1 className="font-cinzel text-xl md:text-3xl tracking-widest opacity-80 leading-relaxed text-parchment-200">
          Messrs Moony, Wormtail, Padfoot, and Prongs <br/>
          <span className="text-sm md:text-lg opacity-60 block mt-2">Purveyors of Aids to Magical Mischief-Makers</span>
        </h1>

        <h2 className="font-cinzel text-4xl md:text-6xl text-parchment-400 font-bold mt-8 mb-8 tracking-widest uppercase drop-shadow-lg border-b-2 border-t-2 border-parchment-800 py-4">
          The Marauder's Map
        </h2>

        <div className="relative w-full flex flex-col items-center min-h-[300px]">
          
          {step === 'login' ? (
             <form onSubmit={handleLoginSubmit} className="w-full flex flex-col items-center gap-6 animate-fade-in">
               <div className="flex flex-col items-center gap-2">
                 <div className="bg-parchment-800/30 p-4 rounded-full">
                   <User className="w-8 h-8 text-parchment-400" />
                 </div>
                 <p className="font-hand text-xl opacity-80">Identify yourself, wizard.</p>
               </div>
               
               <input 
                 type="text" 
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 placeholder="Enter your name..."
                 className="w-full max-w-xs bg-transparent border-b-2 border-parchment-700 text-center font-cinzel text-xl py-2 focus:outline-none text-parchment-200 placeholder-parchment-800/30 transition-all focus:border-parchment-400"
                 autoFocus
               />
               
               <button 
                  type="submit"
                  disabled={!username.trim()}
                  className="mt-4 px-8 py-2 bg-parchment-800 text-parchment-100 font-cinzel tracking-[0.1em] uppercase hover:bg-parchment-700 transition-colors border border-parchment-500 rounded-sm shadow-lg disabled:opacity-50"
               >
                 Proceed
               </button>
             </form>
          ) : (
            <>
              {/* Voice Control Indicator */}
              <div className="mb-6 flex flex-col items-center gap-2 animate-fade-in">
                 <button 
                   onClick={toggleListening}
                   className={`rounded-full p-4 transition-all duration-300 ${isListening ? 'bg-red-900/50 shadow-[0_0_20px_rgba(255,0,0,0.4)] animate-pulse' : 'bg-parchment-800/30 hover:bg-parchment-800/50'}`}
                   title={isListening ? "Listening..." : "Enable Voice Control"}
                 >
                   {isListening ? <Mic className="w-8 h-8 text-red-200" /> : <MicOff className="w-8 h-8 text-parchment-400" />}
                 </button>
                 <p className="font-hand text-lg opacity-70">
                   {isListening ? "Speak the charm clearly..." : "Tap to activate voice, or type below"}
                 </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="w-full flex flex-col items-center gap-4 animate-fade-in">
                 <input 
                   id="password"
                   type="text" 
                   value={text}
                   onChange={(e) => setText(e.target.value)}
                   placeholder="I solemnly swear..."
                   className="w-full max-w-md bg-transparent border-b-2 border-parchment-700 text-center font-hand text-2xl md:text-3xl py-2 focus:outline-none text-parchment-200 placeholder-parchment-800/30 transition-all focus:border-parchment-400"
                   autoComplete="off"
                 />
                 
                 {error && (
                   <p className="text-red-400 font-cinzel text-sm tracking-widest animate-pulse mt-2">
                     The parchment remains blank. Try again.
                   </p>
                 )}

                 <div className="flex flex-col md:flex-row gap-4 mt-8 w-full justify-center">
                   <button 
                      type="submit"
                      className="px-8 py-3 bg-parchment-800 text-parchment-100 font-cinzel tracking-[0.2em] uppercase hover:bg-parchment-700 transition-colors border border-parchment-500 rounded-sm shadow-lg flex-1 md:flex-none"
                   >
                     Reveal Secrets
                   </button>
                   
                   <button 
                     type="button" 
                     onClick={handleQuickUnlock}
                     className="px-8 py-3 bg-transparent text-parchment-400 font-cinzel tracking-[0.1em] uppercase hover:text-parchment-100 hover:bg-parchment-900/30 transition-colors border border-parchment-800/50 rounded-sm flex items-center justify-center gap-2 flex-1 md:flex-none"
                   >
                     <Wand2 size={18} />
                     Tap to Swear
                   </button>
                 </div>
                 
                 <button onClick={() => setStep('login')} className="mt-4 text-xs text-parchment-800 hover:text-parchment-500 font-cinzel">
                    Not {username}? Change Identity
                 </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntroOverlay;