import React from 'react';
import { Tour, AppState } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNewJourney: () => void;
  appState: AppState;
  currentTour: Tour | null;
  tourHistory: Tour[];
  onSelectHistory: (tour: Tour) => void;
  currentCheckpointIndex: number;
  onCheckpointSelect: (index: number) => void;
  onViewItinerary: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onNewJourney,
  appState,
  currentTour,
  tourHistory,
  onSelectHistory,
  currentCheckpointIndex,
  onCheckpointSelect,
  onViewItinerary
}) => {
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <div className={`fixed inset-y-0 left-0 w-80 bg-[#2c2420] text-[#f0ebe0] z-50 transform transition-transform duration-300 ease-out shadow-2xl flex flex-col border-r border-[#8c2f1b]/30 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-6 border-b border-[#f0ebe0]/10 flex items-center justify-between">
          <div>
            <span className="font-display text-xs tracking-[0.2em] text-[#8c2f1b] uppercase">JournaLens</span>
            <h2 className="font-display text-2xl font-bold mt-1">Travel Journals</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#f0ebe0]/10 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
          
          {/* Section: Current Journey (Only if active) */}
          {currentTour && (appState === AppState.ACTIVE_TOUR || appState === AppState.ITINERARY) && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-2 mb-4 text-[#d4a373]">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <h3 className="font-display text-sm uppercase tracking-widest font-bold">Current Expedition</h3>
              </div>
              
              <div className="bg-[#f0ebe0]/5 rounded-lg p-4 border border-[#f0ebe0]/10">
                <h4 className="font-display text-xl font-bold mb-4">{currentTour.locationName}</h4>
                
                <button 
                  onClick={() => { onViewItinerary(); onClose(); }}
                  className={`w-full text-left flex items-center gap-3 p-2 rounded transition-colors mb-2 ${appState === AppState.ITINERARY ? 'bg-[#8c2f1b] text-white' : 'hover:bg-[#f0ebe0]/10 text-[#f0ebe0]/80'}`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  <span className="font-serif italic text-sm">Full Itinerary Plan</span>
                </button>

                <div className="h-px bg-[#f0ebe0]/10 my-3"></div>

                <div className="space-y-1">
                  {currentTour.checkpoints.map((cp, idx) => (
                    <button
                      key={cp.id}
                      onClick={() => { onCheckpointSelect(idx); onClose(); }}
                      className={`w-full text-left flex items-start gap-3 p-2 rounded transition-colors ${
                         appState === AppState.ACTIVE_TOUR && currentCheckpointIndex === idx 
                         ? 'bg-[#8c2f1b] text-white' 
                         : 'hover:bg-[#f0ebe0]/10 text-[#f0ebe0]/70'
                      }`}
                    >
                      <span className="font-display text-xs mt-1 opacity-60">0{idx + 1}</span>
                      <span className="font-serif text-sm truncate">{cp.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Section: History */}
          {tourHistory.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4 text-[#a8a29e]">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <h3 className="font-display text-sm uppercase tracking-widest font-bold">Past Journeys</h3>
              </div>
              
              <div className="space-y-2">
                {tourHistory.map((historyTour, i) => (
                   <button
                     key={i}
                     onClick={() => { onSelectHistory(historyTour); onClose(); }}
                     className="w-full text-left group"
                   >
                     <div className="p-3 rounded border border-[#f0ebe0]/5 hover:border-[#8c2f1b]/50 hover:bg-[#f0ebe0]/5 transition-all">
                        <div className="flex justify-between items-center mb-1">
                           <span className="font-display font-bold text-[#f0ebe0] group-hover:text-[#d4a373] transition-colors">{historyTour.locationName}</span>
                        </div>
                        <p className="font-serif text-xs text-[#f0ebe0]/50 truncate italic">
                          {historyTour.checkpoints.length} stops • {historyTour.description.substring(0, 30)}...
                        </p>
                     </div>
                   </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#f0ebe0]/10 bg-[#251e1b]">
          <button 
            onClick={() => { onNewJourney(); onClose(); }}
            className="w-full py-3 border border-[#f0ebe0]/20 text-[#f0ebe0] font-display uppercase tracking-widest text-xs hover:bg-[#f0ebe0] hover:text-[#2c2420] transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Start New Journey
          </button>
        </div>
      </div>
    </>
  );
};