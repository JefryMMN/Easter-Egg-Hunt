import React, { useState, useEffect, useCallback, useRef } from 'react';
import LoadingScreen from './components/LoadingScreen';
import RetroWindow from './components/RetroWindow';
import GameEngine from './components/GameEngine';
import { generateClue } from './services/geminiService';
import { HelpCircle, Star, Info, Volume2, VolumeX, FileText } from 'lucide-react';
import { Position } from './types';

// Use a random string for seed to ensure map changes every run
const generateRandomSeed = () => Math.random().toString(36).substring(7).toUpperCase();

// Reusable Icon Component
const DesktopIcon = ({ label, icon: Icon, onClick }: { label: string, icon: any, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
  >
     <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-active:translate-y-1 group-active:shadow-none transition-all">
        <Icon size={24} />
     </div>
     <span className="bg-white border border-black px-1 text-xs sm:text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold">{label}</span>
  </button>
);

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [seed, setSeed] = useState(generateRandomSeed());
  const [clue, setClue] = useState<string | null>(null);
  const [isClueLoading, setIsClueLoading] = useState(false);
  const [moves, setMoves] = useState(0);
  const [foundEgg, setFoundEgg] = useState(false);
  const [eggLocation, setEggLocation] = useState<Position>({ x: 0, y: 0 });
  const [isMuted, setIsMuted] = useState(false);
  const [showReadme, setShowReadme] = useState(false);
  
  // Persistent Audio Context to avoid hitting browser limits
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Callback to receive actual egg position from GameEngine once map is generated
  const handleGameInit = useCallback((pos: Position) => {
    setEggLocation(pos);
  }, []);

  const handleGetClue = async () => {
    if (clue) return;
    setIsClueLoading(true);
    
    // We pass the actual eggLocation reported by GameEngine
    const newClue = await generateClue(new Date().toDateString(), eggLocation, 20, 16);
    setClue(newClue);
    setIsClueLoading(false);
  };

  const handleReboot = () => {
    // Soft reboot: Reset state and generate a new seed without reloading the page
    setIsLoading(true);
    setFoundEgg(false);
    setClue(null);
    setMoves(0);
    setSeed(generateRandomSeed());
  };

  const playSound = useCallback((type: 'blip' | 'chime') => {
      if (isMuted) return;

      // Initialize context lazily on first user interaction/sound
      if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioCtxRef.current;
      
      // Ensure context is running (browsers suspend contexts created without gesture)
      if (ctx.state === 'suspended') {
          ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;

      if (type === 'blip') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
          osc.start(now);
          osc.stop(now + 0.05);
      } else {
          // Success chime
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now); // C5
          osc.frequency.setValueAtTime(659.25, now + 0.2); // E5
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0, now + 1);
          osc.start(now);
          osc.stop(now + 1);
      }
  }, [isMuted]);

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-500 font-retro text-black overflow-hidden relative">
      {/* Wallpaper Pattern */}
      <div className="absolute inset-0 bg-dither opacity-30 pointer-events-none"></div>
      
      {/* Main Content Area */}
      <div className="flex-1 p-2 sm:p-4 relative flex flex-col items-center justify-center overflow-hidden">
        
        {/* Mobile Toolbar (Icons above window to avoid overlap) */}
        <div className="w-full flex justify-end gap-4 mb-2 md:hidden z-20 px-1">
             <DesktopIcon label="Read Me" icon={FileText} onClick={() => setShowReadme(true)} />
             <DesktopIcon label="Sound" icon={isMuted ? VolumeX : Volume2} onClick={() => setIsMuted(!isMuted)} />
        </div>

        {/* Desktop Icons (Sidebar - Absolute positioned) */}
        <div className="hidden md:flex absolute top-4 right-4 flex-col gap-6 items-center z-0">
             <DesktopIcon label="Read Me" icon={FileText} onClick={() => setShowReadme(true)} />
             <DesktopIcon label="Sound" icon={isMuted ? VolumeX : Volume2} onClick={() => setIsMuted(!isMuted)} />
        </div>

        {/* Game Window */}
        <RetroWindow title="The Holiday Egg Hunt" width="max-w-2xl w-full" height="h-auto max-h-[85vh] sm:max-h-[90vh]" className="z-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] flex flex-col">
            <div className="p-2 sm:p-4 bg-gray-100 flex flex-col gap-2 sm:gap-4 items-center flex-1 overflow-y-auto">
                
                {/* Header Info */}
                <div className="w-full flex justify-between items-end border-b-2 border-black pb-2 mb-2">
                    <div className="flex flex-col">
                        <span className="uppercase text-xs tracking-widest text-gray-500">Current Zone</span>
                        <span className="text-xl font-bold">Sector {seed}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="uppercase text-sm sm:text-xs tracking-widest text-gray-500 font-bold">Moves</span>
                        <span className="text-4xl sm:text-xl font-mono leading-none">{moves}</span>
                    </div>
                </div>

                {/* Game Container - Border handled inside GameEngine now */}
                <div className="w-full flex justify-center">
                     <GameEngine 
                        seed={seed} 
                        onMove={() => {
                            setMoves(m => m + 1);
                            playSound('blip');
                        }}
                        onFoundEgg={() => {
                            setFoundEgg(true);
                            playSound('chime');
                        }}
                        onInit={handleGameInit}
                     />
                </div>

                {/* Controls / Status */}
                <div className="w-full flex justify-between items-center mt-2 min-h-[4rem]">
                    <div className="text-sm max-w-[200px] leading-tight hidden sm:block">
                        {foundEgg ? (
                             <span className="text-green-700 font-bold animate-pulse">
                                EGG ACQUIRED! <br/> Returns tomorrow.
                             </span>
                        ) : (
                             <span>Use Arrow Keys, WASD, or Buttons below (Mobile) to navigate.</span>
                        )}
                    </div>

                    <div className="flex flex-col items-end gap-2 ml-auto">
                        {clue ? (
                            <div className="bg-white border border-black p-2 max-w-xs text-xs italic shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]">
                                "{clue}"
                            </div>
                        ) : !foundEgg && (
                            <button 
                                onClick={handleGetClue}
                                disabled={isClueLoading}
                                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-black hover:bg-black hover:text-white transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] disabled:opacity-50"
                            >
                                {isClueLoading ? (
                                    <span>Decrypting...</span>
                                ) : (
                                    <>
                                        <HelpCircle size={16} />
                                        <span>DECRYPT HINT</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </RetroWindow>

        {/* Readme Modal */}
        {showReadme && (
            <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm p-4">
                <RetroWindow title="Read Me.txt" width="w-full max-w-xl" onClose={() => setShowReadme(false)}>
                    <div className="p-6 text-lg leading-relaxed">
                        <h3 className="font-bold text-2xl mb-4 underline">INSTRUCTIONS</h3>
                        <p className="mb-4">
                            Welcome to <strong>The Holiday Egg Hunt</strong> v1.0.
                        </p>
                        <div className="mb-4">
                            <strong className="block mb-1">OBJECTIVE:</strong>
                            Find the hidden Gregorious Egg located somewhere in the winter forest.
                        </div>
                        <div className="mb-4">
                            <strong className="block mb-1">CONTROLS:</strong>
                            <ul className="list-disc ml-6 space-y-2">
                                <li><strong>Desktop:</strong> Arrow Keys or W/A/S/D</li>
                                <li><strong>Mobile:</strong> Use the On-screen Arrow Buttons located below the game screen.</li>
                            </ul>
                        </div>
                        <p className="mb-6">
                            <strong>HINTS:</strong> Use the "DECRYPT HINT" button to ask the system AI for a cryptic clue regarding the egg's location.
                        </p>
                        <div className="w-full flex justify-end">
                            <button 
                                onClick={() => setShowReadme(false)}
                                className="px-6 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition-colors text-base"
                            >
                                CLOSE
                            </button>
                        </div>
                    </div>
                </RetroWindow>
            </div>
        )}

        {/* Win Modal Overlay */}
        {foundEgg && (
            <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm p-4">
                <RetroWindow title="System Alert" width="w-full max-w-sm">
                    <div className="p-6 flex flex-col items-center text-center gap-4">
                        <Star size={48} className="text-[#d4af37] animate-spin-slow" strokeWidth={1} fill="currentColor" />
                        <h2 className="text-2xl font-bold uppercase">Discovery Logged!</h2>
                        <p className="text-lg">You found the Gregorious Egg in {moves} moves.</p>
                        <div className="text-sm text-gray-500 border-t border-black pt-2 w-full">
                            Map Reset: Random
                        </div>
                        <button 
                            onClick={handleReboot}
                            className="mt-2 px-6 py-2 bg-black text-white border-2 border-transparent hover:bg-white hover:text-black hover:border-black transition-all font-bold uppercase"
                        >
                            Reboot System
                        </button>
                    </div>
                </RetroWindow>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;