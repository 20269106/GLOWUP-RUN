import React, { useEffect, useRef } from 'react';
import { CHAR_RUN_SRC } from '../assets';
import { COSMETICS_DATA, CosmeticItem } from '../data/cosmetics';

interface GlowupGameProps {
  season: string;
  skin: string;
  onFinish: (score: number, maxCombo: number, win: boolean) => void;
}

const SEASON_MAP: Record<string, string> = {
  spring: 'spring-warm',
  summer: 'summer-cool',
  autumn: 'autumn-warm',
  winter: 'winter-cool'
};

const SKIN_MAP: Record<string, string> = {
  dry: 'dry',
  oily: 'oily',
  combo: 'combination',
  sensitive: 'sensitive'
};

const GOOD_EMOJI = ['💄', '🌸', '✨', '💅', '🧴'];
const BAD_EMOJI = ['🚫', '⚠️', '❌', '⛔', '🤢'];

export const GlowupGame: React.FC<GlowupGameProps> = ({ season, skin, onFinish }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    score: 0, 
    lives: 3, 
    combo: 0, 
    maxCombo: 0,
    gameRunning: true, 
    frameCount: 0, 
    items: [] as any[],
    bgX: 0, 
    speed: 6.5, 
    lastSpawn: 0,
    consecutiveBadCount: 0,
    player: { x: 0, y: 0, w: 0, h: 0, vy: 0, state: 'run', invincible: 0 }
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let animId: number;

    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;
    const S = Math.max(1, Math.floor(Math.min(W, H) / 180));
    const GY = Math.floor(H * 0.73);

    const charRun = new Image();
    charRun.src = CHAR_RUN_SRC;

    stateRef.current.player = {
      x: W * 0.12, y: GY - 20 * S * 2,
      w: 12 * S * 2, h: 20 * S * 2,
      vy: 0, state: 'run', invincible: 0
    };

    const goodKey1 = SEASON_MAP[season];
    const goodKey2 = SKIN_MAP[skin];

    const allCategories = Object.keys(COSMETICS_DATA);
    const badCategories = allCategories.filter(k => k !== goodKey1 && k !== goodKey2);

    const spawnItem = () => {
      let isGood = Math.random() < 0.5;
      
      if (!isGood && stateRef.current.consecutiveBadCount >= 2) {
        isGood = true;
      }

      if (isGood) {
        stateRef.current.consecutiveBadCount = 0;
      } else {
        stateRef.current.consecutiveBadCount++;
      }

      let cosmetic: CosmeticItem;
      
      if (isGood) {
        const cat = Math.random() > 0.5 ? goodKey1 : goodKey2;
        const pool = COSMETICS_DATA[cat];
        cosmetic = pool[Math.floor(Math.random() * pool.length)];
      } else {
        const cat = badCategories[Math.floor(Math.random() * badCategories.length)];
        const pool = COSMETICS_DATA[cat];
        cosmetic = pool[Math.floor(Math.random() * pool.length)];
      }

      const sz = S * 22;
      const yPos = GY - sz - S * (Math.random() > 0.5 ? 2 : 18);
      const emoji = isGood ? GOOD_EMOJI[Math.floor(Math.random() * GOOD_EMOJI.length)] : BAD_EMOJI[Math.floor(Math.random() * BAD_EMOJI.length)];
      
      stateRef.current.items.push({ 
        x: W + sz, 
        y: yPos, 
        w: sz, 
        h: sz, 
        cosmetic, 
        isGood, 
        emoji, 
        visible: true, 
        hit: false,
        vx: 0,
        vy: 0,
        rotation: 0
      });
    };

    // Immediate spawn
    spawnItem();
    stateRef.current.lastSpawn = 0;

    const loop = () => {
      if (!stateRef.current.gameRunning) return;
      ctx.clearRect(0, 0, W, H);
      stateRef.current.frameCount++;
      const { frameCount, player } = stateRef.current;
      stateRef.current.speed = 6.5 + Math.min(Math.floor(frameCount / 300) * 0.6, 6.5);

      // Draw scrolling city BG
      stateRef.current.bgX -= stateRef.current.speed * 0.3;
      const bgX = stateRef.current.bgX % (W * 0.5);
      
      // Sky
      ctx.fillStyle = '#0f071a'; ctx.fillRect(0, 0, W, H);
      
      // Buildings (scrolling)
      ctx.fillStyle = '#1e0b3b';
      for (let i = 0; i < 6; i++) {
        const bx = (bgX + i * W * 0.25) % (W * 1.5) - W * 0.25;
        const bw = W * 0.15;
        const bh = H * 0.4;
        ctx.fillRect(bx, GY - bh, bw, bh);
        
        // Windows
        ctx.fillStyle = Math.random() > 0.3 ? '#fde047' : '#312e81';
        for (let wx = 10; wx < bw - 10; wx += 20) {
          for (let wy = 10; wy < bh - 20; wy += 30) {
            if ((wx + wy + i) % 7 === 0) {
              ctx.fillStyle = '#fde047';
              ctx.fillRect(bx + wx, GY - bh + wy, 8, 12);
            }
          }
        }
        ctx.fillStyle = '#1e0b3b';
      }

      ctx.fillStyle = '#1a0d2d'; ctx.fillRect(0, GY, W, H-GY);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(0, GY, W, S*2);

      // Spawn
      const spawnInterval = Math.max(35, 65 - Math.floor(frameCount / 500) * 5);
      if (frameCount - stateRef.current.lastSpawn > spawnInterval) {
        spawnItem();
        stateRef.current.lastSpawn = frameCount;
      }

      // Update Items
      stateRef.current.items = stateRef.current.items.filter(it => {
        if (!it.hit) {
          it.x -= stateRef.current.speed;
        } else {
          // Flying away effect
          it.x += it.vx;
          it.y += it.vy;
          it.vy += 0.5;
          it.rotation += 0.2;
        }

        if (it.x + it.w < -200 || it.y > H + 100) return false;
        
        const collides = !(it.x > player.x + player.w || it.x + it.w < player.x || it.y > player.y + player.h || it.y + it.h < player.y);
        
        if (!it.hit && collides) {
          it.hit = true;
          // Apply "flying away" velocities
          it.vx = (Math.random() * 10) + 5;
          it.vy = - (Math.random() * 15 + 10);

          if (it.isGood) {
            stateRef.current.combo++;
            if (stateRef.current.combo > stateRef.current.maxCombo) stateRef.current.maxCombo = stateRef.current.combo;
            stateRef.current.score += 25;
          } else {
            if (player.invincible <= 0) {
              stateRef.current.lives--; 
              stateRef.current.combo = 0;
              player.invincible = 60;
              if (stateRef.current.lives <= 0) {
                stateRef.current.gameRunning = false;
                setTimeout(() => onFinish(stateRef.current.score, stateRef.current.maxCombo, false), 500);
              }
            }
          }
        }

        // Draw Item
        ctx.save();
        ctx.translate(it.x + it.w/2, it.y + it.h/2);
        ctx.rotate(it.rotation);
        
        // Glow effect
        ctx.shadowBlur = it.hit ? 0 : 15;
        ctx.shadowColor = it.isGood ? '#4ade80' : '#f87171';
        
        ctx.font = `${it.w * 0.8}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.emoji, 0, 0);
        ctx.restore();

        // Draw Text under emoji
        if (!it.hit) {
          ctx.font = `bold ${Math.max(10, S * 4)}px sans-serif`;
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.fillText(it.cosmetic.brand, it.x + it.w/2, it.y + it.h + 15);
          ctx.font = `${Math.max(8, S * 3)}px sans-serif`;
          ctx.fillStyle = '#d1d5db';
          ctx.fillText(it.cosmetic.product, it.x + it.w/2, it.y + it.h + 28);
        }

        return true;
      });

      // Update Player
      player.y += player.vy;
      player.vy += 0.6; // Gravity lower for wider parabola
      if (player.y >= GY - player.h) {
        player.y = GY - player.h; player.vy = 0;
      }
      if (player.invincible > 0) player.invincible--;

      // Player visual
      ctx.save();
      if (player.invincible % 10 > 5) ctx.globalAlpha = 0.5;
      ctx.drawImage(charRun, player.x, player.y, player.w, player.h);
      ctx.restore();

      // HUD
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, W, 60);
      ctx.fillStyle = '#ffe066';
      ctx.font = `${Math.max(10, S*4)}px "Press Start 2P"`;
      ctx.textAlign = 'left';
      ctx.fillText(`SCORE: ${stateRef.current.score}/300`, 20, 40);
      ctx.textAlign = 'right';
      ctx.fillText(`LIVES: ${'♥'.repeat(stateRef.current.lives)}`, W - 20, 40);

      if (stateRef.current.score >= 300) {
        stateRef.current.gameRunning = false;
        onFinish(stateRef.current.score, stateRef.current.maxCombo, true);
      }

      animId = requestAnimationFrame(loop);
    };

    const handleJump = () => {
      // Allow jump slightly before hitting the ground or while grounded
      if (stateRef.current.player.y >= GY - stateRef.current.player.h - 10) {
        stateRef.current.player.vy = -20; // Increased for even higher jump
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleJump();
      }
    };

    window.addEventListener('keydown', onKey);
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      handleJump();
    });

    loop();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('mousedown', handleJump);
    };
  }, [season, skin, onFinish]);

  return (
    <div className="fixed inset-0 bg-black cursor-pointer overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

