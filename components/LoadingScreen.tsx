import React, { useEffect, useState } from 'react';

const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500); // Small pause at 100%
          return 100;
        }
        // Random increment to simulate choppy loading
        return prev + Math.floor(Math.random() * 5) + 1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-gray-100 flex flex-col items-center justify-center font-retro text-black">
      <div className="w-32 h-32 mb-8 relative">
        {/* Pixel Snowman assembling animation based on progress */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-24 border-2 border-black rounded-full bg-white transition-opacity duration-300" style={{ opacity: progress > 10 ? 1 : 0 }}></div>
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-16 h-16 border-2 border-black rounded-full bg-white transition-opacity duration-300" style={{ opacity: progress > 30 ? 1 : 0 }}></div>
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-12 h-12 border-2 border-black rounded-full bg-white transition-opacity duration-300" style={{ opacity: progress > 50 ? 1 : 0 }}>
             {/* Eyes */}
             <div className="absolute top-4 left-3 w-1.5 h-1.5 bg-black"></div>
             <div className="absolute top-4 right-3 w-1.5 h-1.5 bg-black"></div>
             {/* Nose */}
             <div className="absolute top-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[6px] border-b-black"></div>
        </div>
        {/* Hat */}
        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 w-16 h-2 bg-black transition-opacity duration-300" style={{ opacity: progress > 70 ? 1 : 0 }}></div>
        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 w-10 h-10 bg-black transition-opacity duration-300" style={{ opacity: progress > 70 ? 1 : 0 }}></div>
      </div>

      <div className="w-64 border-2 border-black p-1 bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
        <div 
          className="h-6 bg-stripes border border-black transition-all duration-200"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <p className="mt-4 text-xl tracking-widest uppercase font-bold">Initializing Gregorious System...</p>
      <div className="mt-2 text-sm text-gray-600">{progress}% Loaded</div>
      
      <div className="absolute bottom-8 flex flex-col items-center">
        <div className="w-8 h-8 border-2 border-black bg-white mb-2 flex items-center justify-center">
             <div className="w-4 h-4 bg-black rotate-45"></div>
        </div>
        <span className="text-xs uppercase tracking-widest">A Gregorious Retro Experience</span>
      </div>
    </div>
  );
};

export default LoadingScreen;