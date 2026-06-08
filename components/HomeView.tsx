import React, { useState } from 'react';

interface HomeViewProps {
  onSearch: (location: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onSearch }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) onSearch(input);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-8 relative overflow-hidden">
      {/* Decorative Border Frame */}
      <div className="absolute inset-4 border-4 double border-[#2c2420] pointer-events-none opacity-50 rounded-lg"></div>
      <div className="absolute inset-6 border border-[#2c2420] pointer-events-none opacity-30 rounded"></div>
      
      {/* Compass / Map Background Detail */}
      <div className="absolute -bottom-20 -right-20 opacity-5 pointer-events-none animate-compass">
        <svg width="400" height="400" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.5">
           <circle cx="50" cy="50" r="45" />
           <circle cx="50" cy="50" r="30" />
           <path d="M50 5 L50 95 M5 50 L95 50" />
           <path d="M50 5 L60 40 L95 50 L60 60 L50 95 L40 60 L5 50 L40 40 Z" fill="currentColor" opacity="0.1"/>
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-lg flex flex-col items-center text-center space-y-8">
        
        <div className="space-y-2">
           <span className="font-display text-sm tracking-[0.3em] uppercase text-[#8c2f1b]">Est. 2025</span>
           <h1 className="text-5xl md:text-7xl font-display font-bold text-[#2c2420] tracking-tight leading-none break-words">
             JournaLens
           </h1>
           <div className="h-px w-24 bg-[#2c2420] mx-auto my-4"></div>
           <p className="text-2xl italic font-serif text-[#57534e]">
             The Virtual Tour Guide
           </p>
        </div>

        <div className="w-full max-w-md bg-[#f0ebe0] p-8 border-journal transform rotate-1 transition-transform hover:rotate-0 shadow-xl relative">
          {/* Tape effect */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#e5e5f7] opacity-60 transform -rotate-2 border-l border-r border-white/50"></div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <label className="block text-left font-display text-xs uppercase tracking-widest mb-2 text-[#8c2f1b]">
                Destination
              </label>
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. The Louvre, Taj Mahal, Machu Picchu..."
                className="w-full bg-transparent border-b-2 border-[#2c2420] py-2 text-xl font-serif text-[#2c2420] placeholder-[#a8a29e] focus:outline-none focus:border-[#8c2f1b] transition-colors"
              />
            </div>
            
            <button 
              type="submit"
              disabled={!input.trim()}
              className="w-full btn-vintage py-4 text-lg"
            >
              Begin Journey
            </button>
          </form>
        </div>
        
        <p className="text-sm font-hand text-[#57534e]">
          "Not all those who wander are lost."
        </p>
      </div>
    </div>
  );
};