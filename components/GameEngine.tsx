import React, { useRef, useEffect, useState, useCallback } from 'react';
import { SeededRNG } from '../utils/rng';
import { TileType, Position } from '../types';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface GameEngineProps {
  seed: string;
  onFoundEgg: () => void;
  onMove: () => void;
  onInit?: (eggPos: Position) => void;
}

const TILE_SIZE = 32;
const MAP_WIDTH = 20;
const MAP_HEIGHT = 16; // 640x512 canvas roughly

// Helper to find all reachable tiles from a starting point
const getReachableTiles = (map: TileType[][], startX: number, startY: number): Position[] => {
    const height = map.length;
    const width = map[0].length;
    const visited = new Set<string>();
    const queue: Position[] = [{x: startX, y: startY}];
    const reachable: Position[] = [];
    
    // Start point
    visited.add(`${startX},${startY}`);
    reachable.push({x: startX, y: startY});

    while(queue.length > 0) {
        const {x, y} = queue.shift()!;
        
        // 4-directional movement
        const dirs = [[0,1], [0,-1], [1,0], [-1,0]];
        for(const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                const key = `${nx},${ny}`;
                if (!visited.has(key)) {
                    // Only SNOW is walkable in this game logic
                    if (map[ny][nx] === TileType.SNOW) {
                        visited.add(key);
                        const pos = {x: nx, y: ny};
                        queue.push(pos);
                        reachable.push(pos);
                    }
                }
            }
        }
    }
    return reachable;
};

const GameEngine: React.FC<GameEngineProps> = ({ seed, onFoundEgg, onMove, onInit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 1, y: 1 });
  const [eggPos, setEggPos] = useState<Position>({ x: 0, y: 0 });
  const [map, setMap] = useState<TileType[][]>([]);
  const [isWinning, setIsWinning] = useState(false);
  
  // Initialize Map based on Seed
  useEffect(() => {
    const rng = new SeededRNG(seed);
    const newMap: TileType[][] = [];

    // 1. Generate terrain
    for (let y = 0; y < MAP_HEIGHT; y++) {
      const row: TileType[] = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        const rand = rng.next();
        if (rand < 0.15) row.push(TileType.TREE);
        else if (rand < 0.20) row.push(TileType.ROCK);
        else if (rand < 0.22) row.push(TileType.DECORATION);
        else if (rand < 0.25) row.push(TileType.WATER);
        else row.push(TileType.SNOW);
      }
      newMap.push(row);
    }

    // 2. Ensure start position is clear
    newMap[1][1] = TileType.SNOW;
    newMap[1][2] = TileType.SNOW;
    newMap[2][1] = TileType.SNOW;

    setPlayerPos({ x: 1, y: 1 });

    // 3. Find valid, reachable egg positions
    // Perform BFS from player start to find all reachable SNOW tiles
    const reachableTiles = getReachableTiles(newMap, 1, 1);
    
    // Filter candidates to ensure egg isn't too close to start (at least 5 steps away)
    const candidates = reachableTiles.filter(p => (Math.abs(p.x - 1) + Math.abs(p.y - 1)) > 5);

    let finalEggPos: Position;

    if (candidates.length > 0) {
        const index = rng.range(0, candidates.length - 1);
        finalEggPos = candidates[index];
    } else {
        // Fallback if map is extremely constricted (rare), place it on a reachable tile even if close
        // or just default to adjacent valid if available.
        if (reachableTiles.length > 1) {
             finalEggPos = reachableTiles[reachableTiles.length - 1];
        } else {
             // Absolute fallback
             finalEggPos = { x: 1, y: 1 }; 
        }
    }
    
    setEggPos(finalEggPos);
    setMap(newMap);
    setIsWinning(false);
    
    // Notify parent of egg location for clues
    if (onInit) {
        onInit(finalEggPos);
    }
  }, [seed, onInit]);

  const attemptMove = useCallback((dx: number, dy: number) => {
    if (isWinning) return;

    setPlayerPos(prev => {
      const nx = prev.x + dx;
      const ny = prev.y + dy;

      // Bounds check
      if (nx < 0 || nx >= MAP_WIDTH || ny < 0 || ny >= MAP_HEIGHT) return prev;

      // Collision check
      const tile = map[ny][nx];
      // Note: Only TileType.SNOW is walkable. All others are obstacles.
      if (tile !== TileType.SNOW) {
        return prev;
      }

      onMove();
      return { x: nx, y: ny };
    });
  }, [map, isWinning, onMove]);

  // Movement Logic
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }

    let dx = 0;
    let dy = 0;

    if (e.key === 'ArrowUp' || e.key === 'w') dy = -1;
    if (e.key === 'ArrowDown' || e.key === 's') dy = 1;
    if (e.key === 'ArrowLeft' || e.key === 'a') dx = -1;
    if (e.key === 'ArrowRight' || e.key === 'd') dx = 1;

    if (dx !== 0 || dy !== 0) {
        attemptMove(dx, dy);
    }
  }, [attemptMove]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Win Check
  useEffect(() => {
    if (playerPos.x === eggPos.x && playerPos.y === eggPos.y && !isWinning) {
      setIsWinning(true);
      onFoundEgg();
    }
  }, [playerPos, eggPos, isWinning, onFoundEgg]);

  // Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#ffffff'; // Snow white
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Map
    map.forEach((row, y) => {
      row.forEach((tile, x) => {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tile === TileType.SNOW) {
          // Subtle dithering for snow texture
          if ((x + y) % 5 === 0) {
            ctx.fillStyle = '#eee';
            ctx.fillRect(px + 10, py + 10, 2, 2);
          }
        } else if (tile === TileType.WATER) {
            // Stripes for water
            ctx.fillStyle = '#000';
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#fff';
            for(let i=0; i<TILE_SIZE; i+=4) {
                ctx.fillRect(px + i, py, 1, TILE_SIZE);
            }
        } else if (tile === TileType.TREE) {
          // Pixel Tree
          ctx.fillStyle = '#000';
          // Trunk
          ctx.fillRect(px + 12, py + 24, 8, 8);
          // Leaves (Triangle approximation with rects)
          ctx.fillRect(px + 8, py + 16, 16, 8);
          ctx.fillRect(px + 4, py + 8, 24, 8);
          ctx.fillRect(px + 12, py, 8, 8);
        } else if (tile === TileType.DECORATION) {
          // Decorated Tree (Green/Red/Gold accents)
          ctx.fillStyle = '#1a472a'; // Muted Green
          ctx.fillRect(px + 12, py + 24, 8, 8); // trunk
          
          ctx.beginPath();
          ctx.moveTo(px + 16, py + 2);
          ctx.lineTo(px + 28, py + 26);
          ctx.lineTo(px + 4, py + 26);
          ctx.fill();

          // Ornaments
          ctx.fillStyle = '#c41e3a'; // Muted Red
          ctx.fillRect(px + 14, py + 10, 4, 4);
          ctx.fillStyle = '#d4af37'; // Warm Gold
          ctx.fillRect(px + 20, py + 18, 4, 4);
        } else if (tile === TileType.ROCK) {
          ctx.fillStyle = '#555';
          ctx.fillRect(px + 4, py + 12, 24, 16);
          ctx.fillStyle = '#999'; // Highlight
          ctx.fillRect(px + 6, py + 14, 4, 4);
        }
      });
    });

    // Draw Egg if close (Proximity hint) or if found
    const dist = Math.sqrt(Math.pow(playerPos.x - eggPos.x, 2) + Math.pow(playerPos.y - eggPos.y, 2));
    
    // Draw "Glow" hint if close
    if (dist < 4 && !isWinning) {
        ctx.strokeStyle = `rgba(212, 175, 55, ${1 - dist/4})`; // Gold fade
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(eggPos.x * TILE_SIZE + 16, eggPos.y * TILE_SIZE + 16, 10 + (Math.sin(Date.now() / 200) * 2), 0, Math.PI * 2);
        ctx.stroke();
    }

    if (isWinning) {
        // Draw the Gregorious Egg
        const ex = eggPos.x * TILE_SIZE + 16;
        const ey = eggPos.y * TILE_SIZE + 16;
        
        // Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#d4af37";
        
        ctx.fillStyle = "#d4af37"; // Gold
        ctx.beginPath();
        ctx.ellipse(ex, ey, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Pattern on egg
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff";
        ctx.fillRect(ex - 5, ey - 2, 10, 2);
        
        // Reset Shadow
        ctx.shadowBlur = 0;
    }

    // Draw Player
    const pX = playerPos.x * TILE_SIZE;
    const pY = playerPos.y * TILE_SIZE;
    
    // Character sprite (Significantly larger to be clearly visible)
    ctx.fillStyle = '#000';
    ctx.fillRect(pX + 4, pY + 2, 24, 28); // Body - Wider and taller
    
    // Scarf (Red accent)
    ctx.fillStyle = '#c41e3a';
    ctx.fillRect(pX + 2, pY + 14, 28, 6); // Scarf - Wider
    ctx.fillRect(pX + 23, pY + 14, 6, 14); // Scarf tail - Longer

    // Face
    ctx.fillStyle = '#fff';
    ctx.fillRect(pX + 6, pY + 5, 20, 10); // Face - Wider
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(pX + 10, pY + 8, 3, 3); // Eye L - Bigger
    ctx.fillRect(pX + 19, pY + 8, 3, 3); // Eye R - Bigger

  }, [map, playerPos, eggPos, isWinning]);

  const ControlButton = ({ dir, icon: Icon }: { dir: {x: number, y: number}, icon: any }) => (
    <button 
        className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-black bg-white active:bg-black active:text-white flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-1 transition-all touch-manipulation"
        onClick={() => attemptMove(dir.x, dir.y)}
    >
        <Icon size={24} />
    </button>
  );

  return (
    <div className="flex flex-col items-center w-full">
        {/* Screen Container - Bezel effect */}
        <div className="relative inline-block border-4 border-double border-gray-400 bg-black p-1 max-w-full shadow-lg">
            <canvas 
                ref={canvasRef} 
                width={MAP_WIDTH * TILE_SIZE} 
                height={MAP_HEIGHT * TILE_SIZE}
                className="block w-full h-auto"
                style={{ imageRendering: 'pixelated', maxWidth: '100%' }}
            />
            {/* CRT Scanline effect overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-10 opacity-20"></div>
        </div>

        {/* Mobile Controls (Hidden on Large Desktop) */}
        <div className="mt-4 grid grid-cols-3 gap-2 w-48 select-none lg:hidden">
            <div className="col-start-2">
                <ControlButton dir={{x: 0, y: -1}} icon={ArrowUp} />
            </div>
            <div className="col-start-1 row-start-2">
                <ControlButton dir={{x: -1, y: 0}} icon={ArrowLeft} />
            </div>
            <div className="col-start-2 row-start-2">
                <ControlButton dir={{x: 0, y: 1}} icon={ArrowDown} />
            </div>
            <div className="col-start-3 row-start-2">
                <ControlButton dir={{x: 1, y: 0}} icon={ArrowRight} />
            </div>
        </div>
    </div>
  );
};

export default GameEngine;