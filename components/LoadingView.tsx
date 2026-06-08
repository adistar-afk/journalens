import React, { useState, useEffect } from 'react';

const PROCESS_STEPS = [
  "Consulting the Archives (Gathering History)...",
  "Charting the Optimal Path...",
  "Curating Visible Landmarks...",
  "Binding Your Travel Journal..."
];

export const LoadingView: React.FC = () => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    // Cycle through steps, holding the last one if it takes longer
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < PROCESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full w-full relative bg-[#f0ebe0] overflow-hidden flex flex-col">
      
      {/* --- SKELETON BACKGROUND (Matches ItineraryView Layout) --- */}
      <div className="absolute inset-0 z-0 flex flex-col md:grid md:grid-cols-12 opacity-40 pointer-events-none grayscale">
          
          {/* Left Column Skeleton */}
          <div className="md:col-span-5 bg-[#f0ebe0] border-b md:border-b-0 md:border-r double border-[#2c2420]/10 p-8 md:p-12 flex flex-col justify-center space-y-8">
             <div className="space-y-4">
                <div className="h-3 bg-[#2c2420]/10 w-24 rounded animate-pulse"></div>
                <div className="h-12 md:h-20 bg-[#2c2420]/10 w-3/4 rounded animate-pulse delay-75"></div>
                <div className="h-12 md:h-16 bg-[#2c2420]/10 w-1/2 rounded animate-pulse delay-100"></div>
             </div>
             
             <div className="space-y-3 pt-8">
                 <div className="h-4 bg-[#2c2420]/10 w-full rounded animate-pulse delay-150"></div>
                 <div className="h-4 bg-[#2c2420]/10 w-5/6 rounded animate-pulse delay-200"></div>
                 <div className="h-4 bg-[#2c2420]/10 w-4/6 rounded animate-pulse delay-300"></div>
             </div>
          </div>

          {/* Right Column Skeleton (Timeline) */}
          <div className="md:col-span-7 bg-[#fdfbf7] p-6 md:p-12 relative overflow-hidden">
               {/* Timeline Line */}
               <div className="absolute left-[39px] md:left-[63px] top-0 bottom-0 w-0.5 border-l-2 border-dashed border-[#2c2420]/10"></div>
               
               {/* Ghost Checkpoints */}
               {[1, 2, 3].map((_, i) => (
                   <div key={i} className="relative pl-12 md:pl-16 pb-12 opacity-50">
                       <div className="absolute left-4 md:left-10 top-1 h-8 w-8 rounded-full border-2 border-[#2c2420]/10 bg-[#f0ebe0] z-10"></div>
                       <div className="space-y-3">
                           <div className="h-6 bg-[#2c2420]/10 w-1/3 rounded animate-pulse"></div>
                           <div className="h-24 bg-white border border-[#2c2420]/5 rounded shadow-sm w-full animate-pulse"></div>
                       </div>
                   </div>
               ))}
          </div>
      </div>

      {/* --- FOREGROUND LOADING CONTENT --- */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#f0ebe0]/60 backdrop-blur-[2px]">
          
          {/* Wooden Gears Animation (Scaled up from Chat) */}
          <div className="relative w-32 h-32 mb-8">
             {/* Big Gear */}
             <div className="absolute inset-0">
                <svg viewBox="0 0 24 24" className="w-full h-full text-[#2c2420] animate-spin" style={{ animationDuration: '8s' }}>
                  <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                  <path fill="currentColor" d="M21.9 10.2c-.2-1.2-.7-2.3-1.4-3.3l-2.3.8c-.5-.7-1.2-1.3-1.9-1.8l.8-2.3c-1-1-2.4-1.6-3.8-1.7V4.5c-.9.1-1.8.4-2.6.9l-1.5-2c-1.3.6-2.4 1.5-3.2 2.7l1.9 1.6c-.4.8-.6 1.7-.7 2.6H4.5c.1 1.4.7 2.7 1.6 3.8l2.3-.8c.7.5 1.4 1 2.2 1.3l-.8 2.3c1 1 2.3 1.7 3.7 2v-2.5c.9-.1 1.8-.4 2.6-.9l1.5 2c1.3-.6 2.4-1.5 3.2-2.7l-1.9-1.6c.4-.8.6-1.7.7-2.6h2.8zM12 16c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" opacity="0.9"/>
                </svg>
             </div>
             {/* Small Gear (Interlocking) */}
             <div className="absolute -bottom-4 -right-4 w-20 h-20">
                <svg viewBox="0 0 24 24" className="w-full h-full text-[#8c2f1b] animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
                   <path fill="currentColor" d="M21.9 10.2c-.2-1.2-.7-2.3-1.4-3.3l-2.3.8c-.5-.7-1.2-1.3-1.9-1.8l.8-2.3c-1-1-2.4-1.6-3.8-1.7V4.5c-.9.1-1.8.4-2.6.9l-1.5-2c-1.3.6-2.4 1.5-3.2 2.7l1.9 1.6c-.4.8-.6 1.7-.7 2.6H4.5c.1 1.4.7 2.7 1.6 3.8l2.3-.8c.7.5 1.4 1 2.2 1.3l-.8 2.3c1 1 2.3 1.7 3.7 2v-2.5c.9-.1 1.8-.4 2.6-.9l1.5 2c1.3-.6 2.4-1.5 3.2-2.7l-1.9-1.6c.4-.8.6-1.7.7-2.6h2.8zM12 16c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z"/>
                </svg>
             </div>
          </div>

          <div className="max-w-md text-center px-6">
             <h2 className="text-2xl md:text-3xl font-display font-bold text-[#2c2420] mb-2 tracking-wide animate-fade-in">
               {PROCESS_STEPS[stepIndex]}
             </h2>
             <div className="w-32 h-1 bg-[#2c2420]/10 mx-auto rounded-full mt-6 overflow-hidden">
                <div className="h-full bg-[#8c2f1b] animate-progress"></div>
             </div>
          </div>

      </div>
      
      <style>{`
        @keyframes progress-slide {
            0% { width: 0%; transform: translateX(-100%); }
            50% { width: 50%; }
            100% { width: 100%; transform: translateX(100%); }
        }
        .animate-progress {
            animation: progress-slide 2s infinite linear;
        }
      `}</style>
    </div>
  );
};