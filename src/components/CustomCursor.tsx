import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isClick, setIsClick] = useState(false);
  const [isHover, setIsHover] = useState(false);
  const sparkles = useRef<any[]>([]);
  const requestRef = useRef<number>();

  const PIXEL_SIZE = 3;
  const WAND_SIZE = 16; // 16x16 grid

  // 1: Handle (Purple), 2: Tip (Gold/Yellow), 3: Sparkle (Pink), 4: White
  const WAND_MAP = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];

  const COLORS: any = {
    1: '#a259ff', // Purple Handle
    2: '#ffe066', // Gold Tip
    3: '#ff6eb4', // Pink Sparkle
    4: '#ffffff', // White
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement;
      setIsHover(!!(target.tagName === 'BUTTON' || target.closest('button')));
    };

    const handleDown = (e: MouseEvent) => {
      setIsClick(true);
      for (let i = 0; i < 8; i++) {
        sparkles.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 20 + Math.random() * 10,
          color: Object.values(COLORS)[Math.floor(Math.random() * 4)]
        });
      }
    };

    const handleUp = () => setIsClick(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    const animate = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update sparkles
      sparkles.current = sparkles.current.filter(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life--;
        if (p.life > 0) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / 30;
          ctx.fillRect(p.x, p.y, PIXEL_SIZE, PIXEL_SIZE);
          return true;
        }
        return false;
      });
      ctx.globalAlpha = 1;

      // Draw Wand Cursor directly at current position
      const renderX = pos.x;
      const renderY = pos.y;

      for (let row = 0; row < WAND_SIZE; row++) {
        for (let col = 0; col < WAND_SIZE; col++) {
          const val = WAND_MAP[row][col];
          if (val) {
            let color = COLORS[val];
            if (isClick) color = '#ffffff';
            else if (isHover && val === 2) color = '#ffffff';

            const px = renderX + col * PIXEL_SIZE;
            const py = renderY + row * PIXEL_SIZE;

            // Outline
            ctx.fillStyle = '#000000';
            ctx.fillRect(px - 1, py - 1, PIXEL_SIZE + 2, PIXEL_SIZE + 2);
            // Main Pixel
            ctx.fillStyle = color;
            ctx.fillRect(px, py, PIXEL_SIZE, PIXEL_SIZE);
          }
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [pos, isClick, isHover]);

  return (
    <canvas
      ref={canvasRef}
      width={window.innerWidth}
      height={window.innerHeight}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 99999,
        imageRendering: 'pixelated'
      }}
    />
  );
};
