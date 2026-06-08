import React, { useState, useEffect, useRef } from 'react';
import { Tour } from '../types';

interface ItineraryViewProps {
  tour: Tour;
  onStartTour: (index?: number) => void;
  onViewJournal?: () => void;
  onCheckpointOpen?: (id: number) => void;
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({ tour, onStartTour, onViewJournal, onCheckpointOpen }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const hasAutoOpened = useRef(false);

  // Auto-expand the first checkpoint when its summary is loaded
  useEffect(() => {
    // If the tour is completed (journal data exists), do not auto-open anything.
    if (tour.journalData) return;

    if (tour.checkpoints && tour.checkpoints.length > 0) {
      const firstCp = tour.checkpoints[0];
      
      // Check if it is enriched: 
      // 1. Not "Loading summary..."
      // 2. Not the failure message "Information currently unavailable."
      const isLoaded = firstCp.summary !== "Loading summary...";
      const isFailed = firstCp.summary === "Information currently unavailable.";
      
      if (isLoaded && !isFailed && !hasAutoOpened.current) {
        setExpandedId(firstCp.id);
        hasAutoOpened.current = true;
      }
    }
  }, [tour]);

  const toggleAccordion = (id: number) => {
      // Mark as interacted so auto-opener doesn't steal focus later if a background task finishes
      hasAutoOpened.current = true;
      
      const newExpandedId = expandedId === id ? null : id;
      setExpandedId(newExpandedId);
      
      // If opening (not closing) and we have a callback, notify parent to prioritize enrichment
      if (newExpandedId !== null && onCheckpointOpen) {
          onCheckpointOpen(id);
      }
  };

  return (
    <div className="h-full w-full relative bg-[#f0ebe0] overflow-hidden flex flex-col">
      {/* Unified Scrollable Container covering entire viewport */}
      <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth">
        
        <div className="max-w-7xl mx-auto md:grid md:grid-cols-12 min-h-full">
          
          {/* Left Column: Header & Summary (Sticky on Desktop) */}
          <div className="md:col-span-5 bg-[#f0ebe0] relative z-10 border-b-4 md:border-b-0 md:border-r-4 double border-[#2c2420]/20 flex flex-col">
            <div className="md:sticky md:top-0 md:h-screen md:overflow-y-auto no-scrollbar flex flex-col justify-center p-8 md:p-12 min-h-[50vh]">
              
              {/* Decorative Background Elements */}
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-5">
                 <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                       <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                 </svg>
              </div>

              {/* Content */}
              <div className="relative z-10 text-center md:text-left space-y-6">
                 <div className="inline-block border-b-2 border-[#8c2f1b] pb-1 mb-4">
                    <span className="font-display text-sm tracking-[0.3em] text-[#8c2f1b] uppercase">Explorer's Itinerary</span>
                 </div>
                 
                 <h2 className="text-5xl md:text-7xl font-display font-bold text-[#2c2420] leading-none tracking-tight break-words">
                   {tour.locationName}
                 </h2>
                 
                 <div className="flex items-center justify-center md:justify-start gap-4 text-[#2c2420]/40 my-4">
                     <div className="h-px bg-[#2c2420]/40 w-16"></div>
                     <span className="font-hand text-xl">Est. {new Date().getFullYear()}</span>
                     <div className="h-px bg-[#2c2420]/40 w-16"></div>
                 </div>

                 <p className="text-xl md:text-2xl font-serif italic text-[#57534e] leading-relaxed">
                  "{tour.description}"
                 </p>
                 
                 {/* Large Stamp/Icon decoration */}
                 <div className="mt-8 flex justify-center md:justify-start opacity-80">
                    <div className="w-24 h-24 rounded-full border-4 border-[#2c2420]/20 flex items-center justify-center transform -rotate-12">
                       <div className="w-20 h-20 rounded-full border border-[#2c2420]/20 flex items-center justify-center">
                          <svg className="w-12 h-12 text-[#8c2f1b]/60" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                       </div>
                    </div>
                 </div>
                 
                 {tour.journalData && (
                     <div className="mt-8 bg-[#8c2f1b]/10 p-4 border border-[#8c2f1b]/30 rounded text-left">
                        <div className="flex items-center gap-2 text-[#8c2f1b] font-bold font-display uppercase text-xs tracking-widest mb-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            Tour Completed
                        </div>
                        <p className="text-sm font-serif italic text-[#2c2420]">
                            Your journal for this location has been saved.
                        </p>
                     </div>
                 )}
              </div>

            </div>
          </div>

          {/* Right Column: Timeline */}
          <div className="md:col-span-7 bg-[#fdfbf7] p-6 md:p-12 pb-32">
             <div className="relative space-y-0 max-w-3xl mx-auto">
                {/* Dashed Path Line */}
                <div className="absolute left-[15px] top-4 bottom-4 w-0.5 border-l-2 border-dashed border-[#2c2420]/20"></div>

                {tour.checkpoints.map((cp, idx) => {
                  const isLoading = cp.summary === "Loading summary...";
                  
                  return (
                    <div key={cp.id} className="relative pl-12 pb-8 last:pb-0">
                      {/* Map Marker */}
                      <div 
                        className={`absolute left-0 top-1 h-8 w-8 rounded-full border-2 border-[#2c2420] z-10 flex items-center justify-center transition-all duration-300 shadow-sm ${
                          expandedId === cp.id ? 'bg-[#8c2f1b] text-[#f0ebe0] scale-110' : 'bg-[#f0ebe0] text-[#2c2420]'
                        }`}
                      >
                         <span className="font-display text-sm font-bold">{idx + 1}</span>
                      </div>
                      
                      <div className="flex flex-col">
                        <button 
                          onClick={() => toggleAccordion(cp.id)}
                          className="text-left group focus:outline-none"
                        >
                          <div className="flex items-center justify-between border-b border-[#2c2420]/10 pb-4 pt-1 pr-2 hover:bg-[#2c2420]/5 transition-colors rounded-lg rounded-l-none pl-2 -ml-2">
                            <h3 className={`text-xl md:text-2xl font-display font-bold transition-colors ${expandedId === cp.id ? 'text-[#8c2f1b]' : 'text-[#2c2420] group-hover:text-[#8c2f1b]'}`}>
                              {cp.title}
                            </h3>
                            {/* Chevron Icon */}
                            <svg 
                              className={`w-6 h-6 text-[#8c2f1b] transform transition-transform duration-300 ${expandedId === cp.id ? 'rotate-180' : ''}`} 
                              fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </button>

                        {/* Expanded Content */}
                        <div 
                          className={`grid transition-all duration-500 ease-in-out ${
                            expandedId === cp.id ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="bg-[#fff] p-6 md:p-8 border border-[#2c2420]/10 shadow-md relative transform md:rotate-1 rounded-sm">
                              {/* Tape Visual */}
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#f0ebe0] opacity-50 shadow-sm -rotate-2"></div>

                              {isLoading ? (
                                  <div className="space-y-4 animate-pulse">
                                      <div className="h-4 bg-[#2c2420]/10 rounded w-full"></div>
                                      <div className="h-4 bg-[#2c2420]/10 rounded w-5/6"></div>
                                      <div className="h-4 bg-[#2c2420]/10 rounded w-4/6"></div>
                                  </div>
                              ) : (
                                  <p className="text-[#2c2420] text-lg font-serif leading-loose mb-6">
                                    {cp.summary}
                                  </p>
                              )}
                              
                              <div className="mb-8 p-4 bg-[#f9f7f1] border border-[#2c2420]/5 rounded min-h-[100px]">
                                 <h4 className="font-hand text-xl font-bold text-[#8c2f1b] mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    Things to spot:
                                 </h4>
                                 {cp.lookFor && cp.lookFor.length > 0 ? (
                                     <ul className="space-y-2 font-hand text-lg text-[#57534e]">
                                       {cp.lookFor.map((item, i) => (
                                         <li key={i} className="flex items-start gap-2">
                                           <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#8c2f1b] shrink-0"></span>
                                           {item}
                                         </li>
                                       ))}
                                     </ul>
                                 ) : (
                                     <div className="space-y-3 animate-pulse">
                                         <div className="h-3 bg-[#8c2f1b]/20 rounded w-3/4"></div>
                                         <div className="h-3 bg-[#8c2f1b]/20 rounded w-2/3"></div>
                                         <div className="h-3 bg-[#8c2f1b]/20 rounded w-1/2"></div>
                                     </div>
                                 )}
                              </div>

                              <button 
                                 disabled={isLoading}
                                 onClick={(e) => {
                                     e.stopPropagation();
                                     if(onStartTour) onStartTour(idx);
                                 }}
                                 className="w-full btn-vintage py-3 text-sm flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 <span>{isLoading ? "Preparing Guide..." : "Open Guide"}</span>
                                 {!isLoading && <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
             </div>
          </div>
          
        </div>
      </div>

      {/* Fixed Footer CTA */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none p-4 pb-6 bg-gradient-to-t from-[#f0ebe0] via-[#f0ebe0]/90 to-transparent z-30 flex justify-center">
        {tour.journalData && onViewJournal ? (
            <button 
              onClick={onViewJournal}
              className="pointer-events-auto bg-[#8c2f1b] text-[#f0ebe0] font-display font-bold text-lg py-4 px-10 rounded-full shadow-xl hover:bg-[#6b2415] hover:scale-105 transition-all flex items-center gap-3 border-2 border-[#f0ebe0]"
            >
              <span>Open Travel Journal</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
            </button>
        ) : (
            <button 
              onClick={() => onStartTour(0)}
              className="pointer-events-auto bg-[#2c2420] text-[#f0ebe0] font-display font-bold text-lg py-4 px-10 rounded-full shadow-xl hover:bg-[#8c2f1b] hover:scale-105 transition-all flex items-center gap-3 border-2 border-[#f0ebe0]"
            >
              <span>Start Walking Tour</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
        )}
      </div>
    </div>
  );
};