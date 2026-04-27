/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, ShoppingBag, Wand2, Play } from 'lucide-react';
import { getCosmeticRecommendations, CosmeticProduct } from './services/geminiService';
import { CHAR_RUN_SRC, CHAR_WIN_SRC, CHAR_OVER_SRC } from './assets';
import { GlowupGame } from './components/GlowupGame';
import { CustomCursor } from './components/CustomCursor';

// --- DATA ---
const PC_DATA: any = {
  spring: { label: '봄 웜톤' },
  summer: { label: '여름 쿨톤' },
  autumn: { label: '가을 웜톤' },
  winter: { label: '겨울 쿨톤' }
};

const SK_DATA: any = {
  dry: { label: '건성' },
  oily: { label: '지성' },
  combo: { label: '복합성' },
  sensitive: { label: '민감성' }
};

const FloatingEmojis = () => {
  const elements = [
    { icon: '💄', color: '#ff4d8d' },
    { icon: '✨', color: '#ffe066' },
    { icon: '💅', color: '#ff99cc' },
    { icon: '🧴', color: '#aaffcc' },
    { icon: '🌸', color: '#ffb3d9' },
    { icon: '👄', color: '#ff3366' },
    { icon: '✦', color: '#ffe066' },
  ];
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => {
        const item = elements[i % elements.length];
        return (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 + '%', 
              y: Math.random() * 100 + '%',
              scale: 0.4 + Math.random() * 0.6,
              opacity: 0.1 + Math.random() * 0.4
            }}
            animate={{ 
              y: [null, '-=30', '+=30'],
              rotate: [0, 15, -15, 0],
              opacity: [null, 0.6, 0.3]
            }}
            transition={{ 
              duration: 4 + Math.random() * 6, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5
            }}
            style={{ color: item.color, filter: 'drop-shadow(0 0 8px currentColor)' }}
            className="absolute text-3xl select-none"
          >
            {item.icon}
          </motion.div>
        );
      })}
    </div>
  );
};

const Fireworks = () => {
  const colors = ['#ffe066', '#ff4d8d', '#aaffcc', '#7c3aed', '#ffffff'];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 12 }).map((_, j) => {
        const color = colors[j % colors.length];
        return (
          <motion.div
            key={j}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0, 1.5, 2],
              x: (10 + Math.random() * 80) + '%',
              y: (10 + Math.random() * 60) + '%'
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              delay: j * 0.6,
              ease: "easeOut"
            }}
            className="absolute"
          >
            <div className="relative">
              {Array.from({ length: 24 }).map((_, k) => {
                const angle = (k / 24) * Math.PI * 2;
                const distance = 100 + Math.random() * 50;
                return (
                  <motion.div
                    key={k}
                    className="absolute rounded-full"
                    style={{ 
                      backgroundColor: color,
                      width: Math.random() * 6 + 2 + 'px',
                      height: Math.random() * 6 + 2 + 'px',
                      boxShadow: `0 0 15px ${color}`
                    }}
                    animate={{ 
                      x: [0, Math.cos(angle) * distance],
                      y: [0, Math.sin(angle) * distance],
                      opacity: [1, 0],
                      scale: [1, 0.5]
                    }}
                    transition={{
                      duration: 1.8,
                      ease: "easeOut",
                    }}
                  />
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

interface PixelBackgroundProps {
  children: React.ReactNode;
  id?: string;
  variant?: 'normal' | 'win' | 'fail';
  key?: string | number;
}

const PixelBackground = ({ children, id, variant = 'normal' }: PixelBackgroundProps) => (
  <div id={id} className={`min-h-screen w-full relative overflow-hidden text-[#ffd4f5] font-['Press_Start_2P'] select-none ${
    variant === 'fail' ? 'bg-[#400d0d]' : 
    variant === 'normal' ? 'bg-gradient-to-b from-[#2d0a4a] via-[#1a0840] to-[#0d0420]' : 
    'bg-[#0d0420]'
  }`}>
    {/* Grid / Dots overlay */}
    <div className="absolute inset-0 opacity-[0.15] pointer-events-none" 
      style={{ 
        backgroundImage: 'radial-gradient(circle, #ffe066 0.5px, transparent 0.5px)', 
        backgroundSize: '32px 32px' 
      }} 
    />
    
    {variant === 'fail' && (
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-red-600 blur-xl mix-blend-multiply"
            style={{ 
              width: Math.random() * 100 + 50 + 'px',
              height: Math.random() * 100 + 50 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              opacity: 0.4
            }}
          />
        ))}
      </div>
    )}

    {variant === 'win' && <Fireworks />}
    {children}
  </div>
);

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'setup' | 'playing' | 'end' | 'recommendations'>('menu');
  const [profile, setProfile] = useState<{ season: string, skin: string }>({ season: '', skin: '' });
  const [gameState, setGameState] = useState<{ score: number, maxCombo: number, win: boolean }>({ score: 0, maxCombo: 0, win: false });
  const [recommendations, setRecommendations] = useState<CosmeticProduct[]>([]);
  const [loading, setLoading] = useState(false);

  const handleStartGame = () => setScreen('playing');
  const handleFinishGame = (score: number, maxCombo: number, win: boolean) => {
    setGameState({ score, maxCombo, win });
    setScreen('end');
  };

  const handleGetRecommendations = async () => {
    setLoading(true);
    const res = await getCosmeticRecommendations(profile.season, profile.skin);
    setRecommendations(res);
    setLoading(false);
    setScreen('recommendations');
  };

  return (
    <AnimatePresence mode="wait">
      <CustomCursor />
      {screen === 'menu' && (
        <PixelBackground key="screen-menu" id="menu">
          <FloatingEmojis />
          <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-8 relative z-10">
            <div className="text-center space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-4"
              >
                <span className="text-[#ffe066] text-3xl animate-pulse">✦</span>
                <h1 className="text-4xl md:text-6xl font-bold text-[#ffe066] drop-shadow-[0_0_15px_rgba(255,224,102,0.6)] tracking-tighter">
                  GLOWUP RUN
                </h1>
                <span className="text-[#ffe066] text-3xl animate-pulse">✦</span>
              </motion.div>
              
              <div className="space-y-2">
                <p className="text-[10px] text-[#c9a4e8] opacity-80 uppercase tracking-widest">픽셀 뷰티 러닝 게임</p>
                <p className="text-[10px] text-[#ffe066] uppercase">나만의 화장품을 찾아라!</p>
              </div>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setScreen('setup')}
              className="px-10 py-6 bg-[#7c3aed] border-4 border-[#ffe066] text-[#ffe066] text-xl shadow-[0_8px_0_0_#b45309,0_15px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_4px_0_0_#b45309,0_8px_10px_rgba(0,0,0,0.4)] hover:translate-y-1 transition-all"
            >
              <div className="flex items-center gap-4">
                <Play size={24} className="fill-[#ffe066]" />
                <span>PRESS START</span>
              </div>
            </motion.button>
          </div>
        </PixelBackground>
      )}

      {screen === 'setup' && (
        <PixelBackground key="screen-setup" id="setup">
          <div className="flex flex-col items-center justify-start min-h-screen p-6 space-y-6 pt-12 overflow-y-auto">
            <h2 className="text-xl text-[#ffe066]">✦ OPTION SELECT ✦</h2>
            <div className="w-full max-w-md">
              <h3 className="text-[10px] text-[#44ff88] mb-4 text-center">▶ PERSONAL COLOR</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.keys(PC_DATA).map(key => (
                  <button
                    key={`pc-${key}`}
                    onClick={() => setProfile(prev => ({ ...prev, season: key }))}
                    className={`p-3 border-4 text-[8px] leading-relaxed transition-all ${profile.season === key ? `bg-[#2d0a4a] border-[#ffe066] text-[#ffe066]` : `bg-[#1a0840] border-[#7c3aed]`}`}
                  >
                    {key.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-full max-w-md">
              <h3 className="text-[10px] text-[#44ff88] mb-4 text-center">▶ SKIN TYPE</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.keys(SK_DATA).map(key => (
                  <button
                    key={`sk-${key}`}
                    onClick={() => setProfile(prev => ({ ...prev, skin: key }))}
                    className={`p-3 border-4 text-[8px] leading-relaxed transition-all ${profile.skin === key ? `bg-[#003020] border-[#44ff88] text-[#aaffcc]` : `bg-[#1a0840] border-[#7c3aed]`}`}
                  >
                    {key.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <button
              disabled={!profile.season || !profile.skin}
              onClick={handleStartGame}
              className="mt-4 px-10 py-5 bg-[#7c3aed] border-4 border-[#ffe066] text-[#ffe066] disabled:opacity-30"
            >
              ▶ START GAME
            </button>
          </div>
        </PixelBackground>
      )}

      {screen === 'playing' && (
        <GlowupGame key="playing" season={profile.season} skin={profile.skin} onFinish={handleFinishGame} />
      )}

      {screen === 'end' && (
        <PixelBackground key="screen-end" id="end" variant={gameState.win ? 'win' : 'fail'}>
          <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-6 relative z-10">
            <h2 className={`text-2xl text-center ${gameState.win ? 'text-[#ffe066]' : 'text-red-500'}`}>
              {gameState.win ? '✦ GLOW UP COMPLETE! ✦' : '☠ GAME OVER ☠'}
            </h2>
            <div className="flex justify-center">
              <img 
                src={gameState.win ? CHAR_WIN_SRC : CHAR_OVER_SRC} 
                alt="character" 
                className="w-32 h-32 object-contain image-pixelated"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <div className="bg-[#1a0a2e] border-4 border-[#7c3aed] p-6 text-center space-y-4 w-full max-w-sm">
              <div className="text-[#ffe066] text-sm">SCORE: {gameState.score}</div>
              <button 
                onClick={handleGetRecommendations}
                disabled={loading}
                className="w-full py-4 bg-[#ffe066] text-[#0d0420] border-4 border-[#b8860b] flex items-center justify-center gap-2"
              >
                {loading ? "분석 중..." : <><Wand2 size={16} /> AI 추천 받기</>}
              </button>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setScreen('playing')} className="px-4 py-2 bg-[#7c3aed] border-2 border-[#ffe066] text-[10px]">RETRY</button>
              <button onClick={() => setScreen('menu')} className="px-4 py-2 bg-[#333] border-2 border-[#c9a4e8] text-[10px]">MENU</button>
            </div>
          </div>
        </PixelBackground>
      )}

      {screen === 'recommendations' && (
        <PixelBackground key="screen-recs" id="recommendations">
          <div className="min-h-screen p-6 flex flex-col pt-12 overflow-y-auto">
            <h2 className="text-[#ffe066] text-xl text-center mb-8 flex items-center justify-center gap-2">
              <ShoppingBag size={24} /> AI RECOMMENDS
            </h2>
            <div className="space-y-6 w-full max-w-lg mx-auto pb-20 text-[10px]">
              {recommendations.map((item, idx) => (
                <div key={`rec-${idx}-${item.name}`} className="bg-[#1a0a2e] border-2 border-[#7c3aed] p-4 space-y-2">
                  <div className="text-[#ffe066] font-bold">{item.brand}</div>
                  <div className="text-white underline">{item.name}</div>
                  <div className="text-[#c9a4e8] leading-relaxed">{item.reason}</div>
                  <div className="text-[#ffe066] text-right">{item.priceRange}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setScreen('menu')} className="fixed bottom-4 left-1/2 -translate-x-1/2 px-8 py-4 bg-[#7c3aed] border-4 border-[#ffe066] flex items-center gap-2">
              <RefreshCcw size={16} /> 다시 하기
            </button>
          </div>
        </PixelBackground>
      )}
    </AnimatePresence>
  );
}

