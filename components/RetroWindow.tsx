import React from 'react';
import { X, Minus, Square } from 'lucide-react';

interface RetroWindowProps {
  title: string;
  children: React.ReactNode;
  width?: string;
  height?: string;
  onClose?: () => void;
  isActive?: boolean;
  className?: string;
}

const RetroWindow: React.FC<RetroWindowProps> = ({ 
  title, 
  children, 
  width = 'w-full', 
  height = 'h-auto',
  onClose,
  isActive = true,
  className = ""
}) => {
  return (
    <div className={`flex flex-col border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-lg overflow-hidden ${width} ${height} ${className}`}>
      {/* Title Bar */}
      <div className={`border-b-2 border-black px-2 py-1 flex items-center justify-between ${isActive ? 'bg-stripes' : 'bg-white'}`}>
        <div className="flex items-center gap-2">
            <button 
                onClick={onClose}
                className="w-4 h-4 border border-black bg-white active:bg-black flex items-center justify-center hover:bg-gray-100"
            >
              {/* Close Box */}
            </button>
        </div>
        
        <div className={`px-4 ${isActive ? 'bg-white' : 'bg-white'} border-x border-black mx-auto`}>
            <span className="font-bold text-lg uppercase tracking-wide select-none text-black">{title}</span>
        </div>

        <div className="w-4"></div> {/* Spacer for balance */}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto relative p-0 bg-white text-black">
        {children}
      </div>
    </div>
  );
};

export default RetroWindow;