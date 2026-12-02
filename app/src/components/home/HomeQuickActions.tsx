import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Heart, Users, Mail, Zap, X } from 'lucide-react';
import type { HomeState } from './useHomeState';

export default function HomeQuickActions({ s, setActiveView }: { s: HomeState; setActiveView: (v: string) => void }) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number; isDragging: boolean; moved: boolean }>({
    startX: 0, startY: 0, startPosX: 0, startPosY: 0, isDragging: false, moved: false
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only primary button
    if (e.button !== 0) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPosX: position?.x ?? rect.left,
      startPosY: position?.y ?? rect.top,
      isDragging: true,
      moved: false,
    };
    e.preventDefault();
  }, [position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const drag = dragRef.current;
    if (!drag.isDragging) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      drag.moved = true;
    }
    setPosition({
      x: drag.startPosX + dx,
      y: drag.startPosY + dy,
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current.isDragging = false;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const style: React.CSSProperties = position
    ? { position: 'fixed', left: position.x, top: position.y }
    : { position: 'fixed', bottom: '2rem', right: '2rem' };

  const handleFabClick = () => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    s.setQuickActionsOpen(!s.quickActionsOpen);
  };

  return (
    <div
      ref={containerRef}
      style={style}
      className="z-[50] flex flex-col items-end gap-3 select-none cursor-grab active:cursor-grabbing"
      id="quick-actions-fab"
      onMouseDown={handleMouseDown}
    >
      {s.quickActionsOpen && (
        <div className="flex flex-col items-end gap-3 mb-1 animate-in slide-in-from-bottom-5 fade-in duration-300">
          {[
            { label: 'Faire un Don', view: 'donate', icon: Heart, color: 'bg-rose-500 hover:bg-rose-600 border-rose-400' },
            { label: 'Devenir Volontaire', view: 'portal', icon: Users, color: 'bg-[#C9A84C] hover:bg-amber-600 text-[#0D2B45] border-[#C9A84C]/50' },
            { label: 'Nous Contacter', view: 'contact', icon: Mail, color: 'bg-sky-500 hover:bg-sky-600 border-sky-400' },
          ].map((action, i) => (
            <div key={i} className="flex items-center gap-2.5 group">
              <span className="bg-white text-[#0D2B45] font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border border-gray-150 shadow-md group-hover:scale-105 transition-all">
                {action.label}
              </span>
              <button
                onClick={() => { setActiveView(action.view); s.setQuickActionsOpen(false); }}
                className={`w-11 h-11 rounded-full ${action.color} transition-all flex items-center justify-center shadow-lg hover:scale-110 cursor-pointer border`}
                title={action.label}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <action.icon className={`w-5 h-5 ${action.view === 'portal' || action.view === 'contact' ? '' : 'fill-current'}`} />
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        onClick={handleFabClick}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 cursor-pointer border-2 ${
          s.quickActionsOpen
            ? 'bg-[#0D2B45] text-[#E8D5A3] border-[#C9A84C]'
            : 'bg-gradient-to-r from-[#0D2B45] to-[#1A4A6B] text-[#E8D5A3] border-[#C9A84C] hover:shadow-[#C9A84C]/25 ring-4 ring-[#C9A84C]/10 animate-pulse'
        }`}
        title="Actions Rapides"
      >
        {s.quickActionsOpen ? <X className="w-6 h-6 rotate-90 transition-transform duration-300" /> : <Zap className="w-6 h-6 transition-transform duration-300 fill-current text-[#E8D5A3]" />}
      </button>
    </div>
  );
}
