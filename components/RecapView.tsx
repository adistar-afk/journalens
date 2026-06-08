import React, { useEffect, useState } from 'react';
import { Tour, Checkpoint, JournalData } from '../types';
import { generateTourRecap } from '../services/gemini';

interface RecapViewProps {
  tour: Tour;
  onClose: () => void;
  onSaveJournal: (data: JournalData) => void;
}

// Reuse Gear SVG for loading
const SmallGearLoader = () => (
  <div className="relative w-16 h-16 mx-auto mb-2">
     <div className="absolute inset-0">
        <svg viewBox="0 0 24 24" className="w-full h-full text-[#2c2420] animate-spin" style={{ animationDuration: '4s' }}>
          <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><path fill="currentColor" d="M21.9 10.2c-.2-1.2-.7-2.3-1.4-3.3l-2.3.8c-.5-.7-1.2-1.3-1.9-1.8l.8-2.3c-1-1-2.4-1.6-3.8-1.7V4.5c-.9.1-1.8.4-2.6.9l-1.5-2c-1.3.6-2.4 1.5-3.2 2.7l1.9 1.6c-.4.8-.6 1.7-.7 2.6H4.5c.1 1.4.7 2.7 1.6 3.8l2.3-.8c.7.5 1.4 1 2.2 1.3l-.8 2.3c1 1 2.3 1.7 3.7 2v-2.5c.9-.1 1.8-.4 2.6-.9l1.5 2c1.3-.6 2.4-1.5 3.2-2.7l-1.9-1.6c.4-.8.6-1.7.7-2.6h2.8zM12 16c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" opacity="0.9"/>
        </svg>
     </div>
     <div className="absolute -bottom-2 -right-2 w-10 h-10">
        <svg viewBox="0 0 24 24" className="w-full h-full text-[#8c2f1b] animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
           <path fill="currentColor" d="M21.9 10.2c-.2-1.2-.7-2.3-1.4-3.3l-2.3.8c-.5-.7-1.2-1.3-1.9-1.8l.8-2.3c-1-1-2.4-1.6-3.8-1.7V4.5c-.9.1-1.8.4-2.6.9l-1.5-2c-1.3.6-2.4 1.5-3.2 2.7l1.9 1.6c-.4.8-.6 1.7-.7 2.6H4.5c.1 1.4.7 2.7 1.6 3.8l2.3-.8c.7.5 1.4 1 2.2 1.3l-.8 2.3c1 1 2.3 1.7 3.7 2v-2.5c.9-.1 1.8-.4 2.6-.9l1.5 2c1.3-.6 2.4-1.5 3.2-2.7l-1.9-1.6c.4-.8.6-1.7.7-2.6h2.8zM12 16c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z"/>
        </svg>
     </div>
  </div>
);

const VintageConfetti: React.FC = () => {
  const [particles, setParticles] = useState<Array<{id: number, left: number, delay: number, color: string}>>([]);
  useEffect(() => {
    const colors = ['#8c2f1b', '#d4a373', '#2c2420'];
    const newParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute top-0 w-2 h-4 opacity-0 animate-fall"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: '3s',
            transform: `rotate(${Math.random() * 360}deg)`
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        .animate-fall { animation-name: fall; animation-timing-function: ease-in; animation-fill-mode: forwards; }
        @keyframes stamp-bounce {
           0% { transform: scale(2); opacity: 0; }
           60% { transform: scale(0.9); opacity: 1; }
           100% { transform: scale(1); opacity: 1; }
        }
        .animate-stamp { animation: stamp-bounce 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}</style>
    </div>
  );
};

export const RecapView: React.FC<RecapViewProps> = ({ tour, onClose, onSaveJournal }) => {
  const [data, setData] = useState<JournalData | null>(null);
  const [viewMode, setViewMode] = useState<'gratification' | 'journal'>('gratification');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (tour.journalData) {
        setData(tour.journalData);
    } else {
        generateTourRecap(tour.locationName, tour.checkpoints).then(newData => {
            setData(newData);
            onSaveJournal(newData);
        });
    }
  }, [tour, onSaveJournal]);

  // Screen 1: Gratification
  if (viewMode === 'gratification') {
      return (
          // FIX: Added h-full and overflow-y-auto to the outer container for mobile scroll
          <div className="h-full w-full bg-[#f0ebe0] relative overflow-y-auto custom-scrollbar">
               <VintageConfetti />
               <div className="fixed inset-0 pointer-events-none opacity-5">
                    <svg width="100%" height="100%">
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#2c2420" strokeWidth="1"/>
                        </pattern>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
               </div>
               <div className="fixed -bottom-24 -left-24 w-80 h-80 opacity-5 pointer-events-none animate-compass">
                     <svg viewBox="0 0 100 100" fill="none" stroke="#2c2420" strokeWidth="0.5">
                        <circle cx="50" cy="50" r="48" />
                        <path d="M50 2 L50 98 M2 50 L98 50" />
                        <circle cx="50" cy="50" r="30" />
                     </svg>
               </div>

               {/* Container */}
               <div className="min-h-full w-full flex flex-col items-center justify-center p-6 md:p-12 relative z-10">
                   <div className="relative max-w-2xl w-full bg-[#fffdf5] p-8 md:p-12 shadow-2xl border-journal text-center transform transition-all duration-700 animate-fade-in my-8">
                       <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-[#2c2420] opacity-30"></div>
                       <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-[#2c2420] opacity-30"></div>
                       <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-[#2c2420] opacity-30"></div>
                       <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-[#2c2420] opacity-30"></div>

                       <div className="mb-6 relative inline-block">
                           <div className="w-20 h-20 mx-auto bg-[#8c2f1b] text-[#f0ebe0] rounded-full flex items-center justify-center shadow-lg border-4 border-[#f0ebe0] animate-stamp relative z-10">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                               </svg>
                           </div>
                           <div className="absolute inset-0 bg-[#8c2f1b] rounded-full opacity-20 animate-ping" style={{ animationDuration: '2s' }}></div>
                       </div>

                       <h1 className="text-4xl md:text-5xl font-display font-bold text-[#2c2420] mb-2 tracking-tight">Journey Complete</h1>
                       <p className="font-serif italic text-xl text-[#57534e] mb-8">Exploration of {tour.locationName}</p>
                       <div className="h-px w-24 bg-[#2c2420]/20 mx-auto mb-8"></div>

                       <div className="grid grid-cols-2 gap-4 mb-8 text-[#2c2420] max-w-sm mx-auto">
                            <div className="p-4 bg-[#f0ebe0]/40 border border-[#2c2420]/5 rounded flex flex-col items-center">
                                <span className="font-display text-[10px] tracking-widest uppercase text-[#8c2f1b] mb-1">Checkpoints</span>
                                <span className="font-display text-3xl font-bold">{tour.checkpoints.length}</span>
                            </div>
                            <div className="p-4 bg-[#f0ebe0]/40 border border-[#2c2420]/5 rounded flex flex-col items-center">
                                <span className="font-display text-[10px] tracking-widest uppercase text-[#8c2f1b] mb-1">Status</span>
                                <span className="font-display text-xl font-bold mt-1">Logged</span>
                            </div>
                       </div>

                       <div className="min-h-[80px] mb-8 flex items-center justify-center">
                           {data ? (
                               <div className="animate-fade-in space-y-2">
                                   <p className="text-lg font-serif text-[#2c2420] leading-relaxed max-w-md mx-auto italic">"{data.summary}"</p>
                               </div>
                           ) : (
                               <div className="flex flex-col items-center gap-2 opacity-60">
                                  {/* Replaced progress bar with small gear loader */}
                                  <SmallGearLoader />
                                  <span className="font-hand text-[#8c2f1b] text-sm animate-pulse">Binding your journal pages...</span>
                               </div>
                           )}
                       </div>

                       <p className="font-hand text-[#57534e] text-lg mb-8">Your travel log has been updated with sketches and notes.</p>

                       <button 
                           onClick={() => setViewMode('journal')}
                           className="w-full md:w-auto px-10 py-4 btn-vintage text-lg flex items-center justify-center gap-3 mx-auto group bg-white hover:bg-[#2c2420] hover:text-[#f0ebe0] transition-all shadow-md"
                       >
                           <span>Open Travel Journal</span>
                           <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                           </svg>
                       </button>

                   </div>
               </div>
          </div>
      );
  }

  // Screen 2: Travel Journal
  const checkpoints = tour.checkpoints;

  return (
    <div className="h-full w-full bg-[#fdfbf7] text-[#2c2420] flex flex-col overflow-hidden relative">
      <div className="absolute inset-0 opacity-50 pointer-events-none" style={{ backgroundImage: `repeating-linear-gradient(transparent, transparent 31px, #9ca3af 32px)`, marginTop: '4px' }}></div>
      <div className="absolute left-8 top-0 bottom-0 w-px bg-red-300 opacity-30 hidden md:block"></div>

      <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10">
        <div className="p-6 md:p-8 bg-[#fffdf5] border-b-2 double border-[#2c2420]/20 shadow-sm flex flex-col items-center text-center relative">
            <span className="font-display text-[10px] md:text-xs tracking-[0.2em] text-[#8c2f1b] uppercase mb-2">Travel Journal</span>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-[#2c2420] mb-2 md:mb-4">{tour.locationName}</h1>
            <p className="max-w-2xl text-sm md:text-lg font-serif italic text-[#57534e] leading-relaxed">
            {data ? data.journalStory : "Ink is drying..."}
            </p>
        </div>

        <div className="p-4 md:p-8">
            <div className="max-w-4xl mx-auto pb-24 space-y-12 md:space-y-16">
            {checkpoints.map((cp, idx) => {
                const hasImage = cp.annotatedImages && cp.annotatedImages.length > 0;
                const displayImage = hasImage ? cp.annotatedImages![cp.annotatedImages!.length - 1] : null;
                const isEven = idx % 2 === 0;

                return (
                <div key={cp.id} className={`flex flex-col md:flex-row gap-8 md:gap-10 relative ${isEven ? 'md:flex-row-reverse' : ''}`}>
                    <div className="flex-1">
                        <div className={`relative p-5 md:p-6 bg-white shadow-lg transform ${isEven ? 'rotate-1' : '-rotate-1'} border border-gray-200`}>
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#f0ebe0] opacity-80 shadow-sm"></div>
                            <div className="flex justify-between items-baseline mb-3 border-b border-[#2c2420]/10 pb-2">
                                <h3 className="text-xl md:text-2xl font-display font-bold text-[#2c2420]">{cp.title}</h3>
                                <span className="font-hand font-bold text-[#8c2f1b] text-lg">#{idx + 1}</span>
                            </div>
                            {data && data.entries[cp.id] ? (
                                <p className="text-lg md:text-xl font-hand text-[#57534e] leading-loose animate-fade-in">{data.entries[cp.id]}</p>
                            ) : (
                                <p className="text-lg md:text-xl font-hand text-[#57534e] leading-loose opacity-50 animate-pulse">Scribbling notes...</p>
                            )}
                        </div>
                    </div>
                    <div className="flex-1 flex justify-center items-center">
                        {displayImage ? (
                            <div className="bg-white p-2 md:p-3 pb-8 md:pb-12 shadow-2xl transform hover:scale-105 transition-transform duration-500 border border-gray-100 max-w-sm w-full relative cursor-zoom-in" onClick={() => setSelectedImage(displayImage)}>
                                <div className="aspect-[4/3] bg-gray-100 overflow-hidden sepia-[0.3]">
                                    <img src={displayImage} alt="Sketch" className="w-full h-full object-cover" />
                                </div>
                                <div className="absolute bottom-2 md:bottom-4 left-0 right-0 text-center font-hand text-gray-500 text-sm md:text-lg">Figure {idx + 1}: Field Sketch</div>
                            </div>
                        ) : (
                            <div className="w-40 h-24 md:w-48 md:h-32 border-4 border-dashed border-[#2c2420]/20 flex items-center justify-center">
                                <span className="font-display text-[#2c2420]/40 uppercase text-[10px] md:text-xs">No Sketch</span>
                            </div>
                        )}
                    </div>
                </div>
                );
            })}
            </div>
        </div>
      </div>

      <div className="p-3 md:p-6 bg-[#f0ebe0] border-t border-[#2c2420]/10 flex justify-center z-20 shadow-[0_-5px_10px_rgba(0,0,0,0.05)] shrink-0">
        <button onClick={onClose} className="btn-vintage py-2 px-6 md:py-3 md:px-8 text-xs md:text-sm">Close Journal</button>
      </div>

      {selectedImage && (
            <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 animate-fade-in" onClick={() => setSelectedImage(null)}>
                <button onClick={() => setSelectedImage(null)} className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-[110] p-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                <div className="relative p-2 bg-white rotate-1 shadow-2xl max-w-full max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
                    <img src={selectedImage} alt="Full screen" className="max-w-full max-h-[80vh] object-contain sepia-[.2]" />
                </div>
                <button onClick={(e) => {
                        e.stopPropagation();
                        const link = document.createElement('a');
                        link.href = selectedImage!;
                        link.download = `journal-sketch-${Date.now()}.png`;
                        link.click();
                    }} className="mt-8 bg-[#2c2420] text-[#f0ebe0] px-6 py-3 font-display text-sm tracking-widest uppercase shadow-lg hover:bg-[#8c2f1b] transition-colors flex items-center gap-2 z-[110]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4 4m4 4V4" /></svg>
                    Download Sketch
                </button>
            </div>
      )}
    </div>
  );
};