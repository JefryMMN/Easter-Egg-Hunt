import React, { useState, useEffect, useRef } from 'react';
import { Apple, Battery, Wifi } from 'lucide-react';

interface MenuBarProps {
  onOpenReadme?: () => void;
  onReboot?: () => void;
}

export const MenuBar: React.FC<MenuBarProps> = ({ onOpenReadme, onReboot }) => {
    const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const t = setInterval(() => {
            setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }, 1000);
        return () => clearInterval(t);
    }, []);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setActiveMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleMenu = (menu: string) => {
        setActiveMenu(activeMenu === menu ? null : menu);
    };

    const handleAction = (action?: () => void) => {
        if (action) action();
        setActiveMenu(null);
    };

    return (
        <div className="h-8 bg-white border-b-2 border-black flex items-center justify-between px-2 select-none sticky top-0 z-40 shadow-sm font-retro text-lg" ref={menuRef}>
            <div className="flex items-center gap-6 relative h-full">
                {/* Apple Menu */}
                <div 
                    className={`flex items-center justify-center w-8 h-full cursor-pointer transition-colors ${activeMenu === 'apple' ? 'bg-black text-white' : 'hover:bg-gray-200'}`}
                    onClick={() => toggleMenu('apple')}
                >
                   <span className="font-bold text-xl pb-1"></span>
                </div>
                 {activeMenu === 'apple' && (
                    <div className="absolute top-8 left-0 w-56 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col py-1 z-50">
                        <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer" onClick={() => handleAction(onOpenReadme)}>About The Holiday Egg Hunt...</div>
                    </div>
                )}

                {/* File Menu */}
                <div className="relative h-full flex items-center">
                    <span 
                        className={`cursor-pointer px-2 h-full flex items-center ${activeMenu === 'file' ? 'bg-black text-white' : 'hover:underline'}`}
                        onClick={() => toggleMenu('file')}
                    >
                        File
                    </span>
                    {activeMenu === 'file' && (
                        <div className="absolute top-8 left-0 w-48 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col py-1 z-50">
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer" onClick={() => handleAction(onOpenReadme)}>Open Read Me</div>
                            <div className="border-t border-black my-1"></div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Close</div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Save</div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Print...</div>
                        </div>
                    )}
                </div>

                {/* Edit Menu */}
                <div className="relative h-full flex items-center">
                     <span 
                        className={`cursor-pointer px-2 h-full flex items-center ${activeMenu === 'edit' ? 'bg-black text-white' : 'hover:underline'}`}
                        onClick={() => toggleMenu('edit')}
                    >
                        Edit
                    </span>
                    {activeMenu === 'edit' && (
                        <div className="absolute top-8 left-0 w-48 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col py-1 z-50">
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Undo</div>
                            <div className="border-t border-black my-1"></div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Cut</div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Copy</div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Paste</div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Clear</div>
                        </div>
                    )}
                </div>

                 {/* View Menu */}
                 <div className="relative h-full flex items-center">
                     <span 
                        className={`cursor-pointer px-2 h-full flex items-center ${activeMenu === 'view' ? 'bg-black text-white' : 'hover:underline'}`}
                        onClick={() => toggleMenu('view')}
                    >
                        View
                    </span>
                    {activeMenu === 'view' && (
                        <div className="absolute top-8 left-0 w-48 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col py-1 z-50">
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer flex justify-between">
                                <span>Icon</span>
                                <span>✓</span>
                            </div>
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer">List</div>
                            <div className="border-t border-black my-1"></div>
                            <div className="px-4 py-1 text-gray-400 cursor-not-allowed">Clean Up</div>
                        </div>
                    )}
                </div>

                {/* Special Menu */}
                <div className="relative h-full flex items-center">
                     <span 
                        className={`cursor-pointer px-2 h-full flex items-center ${activeMenu === 'special' ? 'bg-black text-white' : 'hover:underline'}`}
                        onClick={() => toggleMenu('special')}
                    >
                        Special
                    </span>
                    {activeMenu === 'special' && (
                        <div className="absolute top-8 left-0 w-48 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col py-1 z-50">
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer">Empty Trash</div>
                            <div className="border-t border-black my-1"></div>
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer" onClick={() => handleAction(onReboot)}>Reboot System</div>
                            <div className="px-4 py-1 hover:bg-black hover:text-white cursor-pointer" onClick={() => window.location.reload()}>Shut Down</div>
                        </div>
                    )}
                </div>

            </div>
            <div className="flex items-center gap-4 text-lg">
                <span className="flex items-center gap-2 cursor-pointer">
                    <Wifi size={16} strokeWidth={2.5} />
                </span>
                <span className="flex items-center gap-2 cursor-pointer">
                    <Battery size={16} strokeWidth={2.5} />
                </span>
                <span className="font-bold">{time}</span>
            </div>
        </div>
    );
};