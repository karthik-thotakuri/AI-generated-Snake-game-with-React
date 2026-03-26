/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 100;

const TRACKS = [
  { id: 1, title: "SEQ_01::VOID_WALKER", artist: "AI_GEN_ALPHA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "SEQ_02::NULL_POINTER", artist: "AI_GEN_BETA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "SEQ_03::STACK_OVERFLOW", artist: "AI_GEN_GAMMA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState(false);

  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Refs for game loop
  const snakeRef = useRef(snake);
  const directionRef = useRef(direction);
  const foodRef = useRef(food);
  const gameOverRef = useRef(gameOver);
  const isGameStartedRef = useRef(isGameStarted);
  const lastProcessedDirectionRef = useRef(INITIAL_DIRECTION);

  // Sync state to refs
  useEffect(() => {
    snakeRef.current = snake;
    directionRef.current = direction;
    foodRef.current = food;
    gameOverRef.current = gameOver;
    isGameStartedRef.current = isGameStarted;
  }, [snake, direction, food, gameOver, isGameStarted]);

  // Audio effect
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("ERR_AUDIO_EXEC:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  const moveSnake = useCallback(() => {
    if (gameOverRef.current || !isGameStartedRef.current) return;

    const currentSnake = snakeRef.current;
    const head = currentSnake[0];
    const currentDir = directionRef.current;
    
    lastProcessedDirectionRef.current = currentDir;

    const newHead = {
      x: head.x + currentDir.x,
      y: head.y + currentDir.y,
    };

    // Check collision with walls
    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      setGameOver(true);
      return;
    }

    // Check collision with self
    if (currentSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      setGameOver(true);
      return;
    }

    const newSnake = [newHead, ...currentSnake];

    // Check if food eaten
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      setScore((s) => {
        const newScore = s + 10;
        setHighScore(prev => Math.max(prev, newScore));
        return newScore;
      });
      
      // Generate new food
      let newFood;
      while (true) {
        newFood = {
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE)
        };
        const onSnake = newSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
        if (!onSnake) break;
      }
      setFood(newFood);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, []);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault(); // Prevent scrolling
      }

      if (!isGameStartedRef.current && !gameOverRef.current && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
         setIsGameStarted(true);
      }

      const currentDir = lastProcessedDirectionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGameStarted(false);
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      if (newFood.x !== INITIAL_SNAKE[0].x || newFood.y !== INITIAL_SNAKE[0].y) break;
    }
    setFood(newFood);
  };

  return (
    <div className="min-h-screen w-full bg-black text-cyan-400 font-mono flex flex-col items-center justify-between p-4 md:p-8 relative overflow-hidden">
      <div className="static-noise"></div>
      <div className="scanline"></div>
      
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrackIndex].url} 
        onEnded={nextTrack}
      />

      {/* Header */}
      <header className="w-full max-w-4xl flex flex-col md:flex-row items-start md:items-center justify-between z-10 mb-6 border-b-2 border-fuchsia-500 pb-4 tear">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl md:text-5xl font-bold glitch" data-text="SYS.SNAKE_EXEC">
            SYS.SNAKE_EXEC
          </h1>
          <p className="text-sm md:text-base text-fuchsia-500 tracking-widest mt-1">
            STATUS: {isGameStarted ? (gameOver ? "TERMINATED" : "RUNNING") : "IDLE"}
          </p>
        </div>

        <div className="flex items-center gap-8 bg-black border-2 border-cyan-400 p-3 shadow-[4px_4px_0px_#ff00ff]">
          <div className="flex flex-col items-start">
            <span className="text-xs text-fuchsia-500 tracking-widest">DATA_YIELD</span>
            <span className="text-2xl font-bold">{score.toString().padStart(4, '0')}</span>
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs text-fuchsia-500 tracking-widest">MAX_YIELD</span>
            <span className="text-2xl font-bold">{highScore.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </header>

      {/* Game Area */}
      <main className="flex-1 flex items-center justify-center z-10 w-full mb-6 tear">
        <div 
          className="relative grid bg-black border-4 border-cyan-400 shadow-[8px_8px_0px_#ff00ff]"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(85vw, 500px)',
            height: 'min(85vw, 500px)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(segment => segment.x === x && segment.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`w-full h-full ${
                  isHead ? 'bg-fuchsia-500 z-10' :
                  isSnake ? 'bg-cyan-400 border border-black' : 
                  isFood ? 'bg-fuchsia-500 animate-pulse z-10 border-2 border-cyan-400' : 
                  'border-[1px] border-cyan-900/30'
                }`}
              />
            );
          })}
          
          {gameOver && (
            <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-fuchsia-500">
              <h2 className="text-4xl md:text-5xl font-bold text-fuchsia-500 mb-4 glitch" data-text="CRITICAL_FAILURE">CRITICAL_FAILURE</h2>
              <p className="text-cyan-400 mb-8 text-xl">FINAL_YIELD: {score}</p>
              <button 
                onClick={resetGame}
                className="px-6 py-3 bg-black border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-none uppercase tracking-widest shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                [ REBOOT_SEQUENCE ]
              </button>
            </div>
          )}
          
          {!isGameStarted && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
              <h2 className="text-2xl md:text-3xl font-bold text-cyan-400 mb-4 animate-pulse">AWAITING_INPUT_SEQUENCE</h2>
              <p className="text-fuchsia-500 text-sm md:text-base border border-fuchsia-500 p-2">INITIALIZE: [W,A,S,D] OR [ARROWS]</p>
            </div>
          )}
        </div>
      </main>

      {/* Music Player */}
      <footer className="z-10 w-full flex justify-center mt-auto tear">
        <div className="w-full max-w-4xl bg-black border-2 border-fuchsia-500 p-4 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-[6px_6px_0px_#00ffff]">
          
          {/* Track Info */}
          <div className="flex flex-col flex-1 w-full border-l-4 border-cyan-400 pl-4">
            <span className="text-xs text-fuchsia-500 mb-1">AUDIO_STREAM_ACTIVE: {isPlaying ? 'TRUE' : 'FALSE'}</span>
            <h3 className="font-bold text-cyan-400 text-lg md:text-xl truncate">{TRACKS[currentTrackIndex].title}</h3>
            <p className="text-cyan-700 text-sm truncate">SRC: {TRACKS[currentTrackIndex].artist}</p>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-2 flex-1 border-x-2 border-cyan-900/50 px-4">
            <div className="flex items-center gap-6">
              <button onClick={prevTrack} className="text-cyan-400 hover:text-fuchsia-500 hover:bg-cyan-400/10 p-2 border border-transparent hover:border-fuchsia-500 transition-none">
                [ &lt;&lt; ]
              </button>
              <button 
                onClick={togglePlay} 
                className="text-black bg-cyan-400 hover:bg-fuchsia-500 px-6 py-2 font-bold transition-none shadow-[2px_2px_0px_#ff00ff]"
              >
                {isPlaying ? '[ || ]' : '[ > ]'}
              </button>
              <button onClick={nextTrack} className="text-cyan-400 hover:text-fuchsia-500 hover:bg-cyan-400/10 p-2 border border-transparent hover:border-fuchsia-500 transition-none">
                [ &gt;&gt; ]
              </button>
            </div>
          </div>

          {/* Volume */}
          <div className="flex flex-col items-end gap-2 flex-1 w-full hidden md:flex">
            <span className="text-xs text-fuchsia-500">OUTPUT_LEVEL</span>
            <div className="flex items-center gap-3 w-full justify-end">
              <button onClick={() => setIsMuted(!isMuted)} className="text-cyan-400 hover:text-fuchsia-500">
                {isMuted || volume === 0 ? '[MUTE]' : '[VOL]'}
              </button>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-32 h-2 bg-black border border-cyan-400 appearance-none cursor-pointer accent-fuchsia-500"
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

