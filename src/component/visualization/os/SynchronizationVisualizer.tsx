"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Lock, Unlock, ShieldAlert, CheckCircle2, 
  Activity, Plus, Trash2, Zap,
  Play, Pause, ChevronRight, RotateCcw
} from "lucide-react";

/**
 * 프로세스 동기화 시각화 (SynchronizationVisualizer v3)
 * - 임계 구역(Critical Section) 진입 시뮬레이션
 * - 경쟁 조건 vs 상호 배제 비교
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

interface Entity {
  id: number;
  status: "idle" | "waiting" | "critical";
  color: string;
}

const COLORS = ["bg-blue-500", "bg-rose-500", "bg-amber-500", "bg-emerald-500", "bg-indigo-500", "bg-cyan-500", "bg-violet-500"];

export default function SynchronizationVisualizer() {
  const [entities, setEntities] = useState<Entity[]>([
    { id: 1, status: "idle", color: COLORS[0] },
    { id: 2, status: "idle", color: COLORS[1] }
  ]);
  const [useLock, setUseLock] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [sharedValue, setSharedValue] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const addEntity = () => {
    if (entities.length < 7) {
      setEntities([...entities, { 
        id: entities.length + 1, 
        status: "idle", 
        color: COLORS[entities.length % COLORS.length] 
      }]);
    }
  };

  const removeEntity = (id: number) => {
    if (entities.length > 1) {
      setEntities(entities.filter(e => e.id !== id));
      if (isLocked) setIsLocked(false);
    }
  };

  const step = useCallback(() => {
    setEntities(prev => {
      const next = prev.map(e => ({ ...e }));
      const dice = Math.random();

      // Exit logic: Critical entities have a chance to leave
      const critical = next.filter(e => e.status === "critical");
      critical.forEach(e => {
        if (dice < 0.4) {
           e.status = "idle";
           if (useLock) setIsLocked(false);
           setSharedValue(v => v + 1);
        }
      });

      // Entry logic: Idle entities have a chance to enter or wait
      const idle = next.filter(e => e.status === "idle");
      if (idle.length > 0 && dice < 0.3) {
        const target = idle[Math.floor(Math.random() * idle.length)];
        target.status = "waiting";
      }

      // Transition Waiting -> Critical
      const waiting = next.filter(e => e.status === "waiting");
      if (waiting.length > 0) {
        if (!useLock) {
          // Race condition: Everyone in!
          waiting.forEach(e => { e.status = "critical"; });
        } else if (!isLocked) {
          // Mutual exclusion: Queue-based entry
          const target = waiting[0];
          target.status = "critical";
          setIsLocked(true);
        }
      }

      return next;
    });
  }, [useLock, isLocked]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(step, 1500 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed, step]);

  const reset = () => {
    setIsPlaying(false);
    setSharedValue(0);
    setIsLocked(false);
    setEntities(prev => prev.map(e => ({ ...e, status: "idle" })));
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Concurrency Control
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            동기화 및 임계 구역 관리
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">여러 프로세스가 공유 자원에 동시 접근할 때 발생하는 경쟁 조건과 이를 방지하는 뮤텍스(Mutex)를 체험합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <button 
             onClick={() => setUseLock(!useLock)} 
             className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all shadow-lg ${useLock ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}
           >
             {useLock ? "Locking: ON" : "Locking: OFF"}
           </button>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={() => { setIsPlaying(false); step(); }} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-zinc-900 text-white"}`}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex flex-col gap-1 min-w-[100px]">
              <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
                 <span>Speed</span>
                 <span>{speed}x</span>
              </div>
              <input 
                type="range" min="0.1" max="1.5" step="0.1" 
                value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-600"
              />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch min-h-[500px]">
        {/* Waiting Pool */}
        <div className="lg:col-span-3 space-y-6">
           <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest text-center">Entry Queue</div>
           <div className="relative h-full min-h-[300px] rounded-[48px] bg-zinc-50/50 dark:bg-zinc-900/30 border-4 border-dashed border-zinc-100 dark:border-zinc-800 p-6 flex flex-col gap-4 items-center">
              <AnimatePresence>
                 {entities.filter(e => e.status === "waiting").map((e) => (
                    <motion.div
                      key={e.id}
                      initial={{ scale: 0, x: -20 }}
                      animate={{ scale: 1, x: 0 }}
                      exit={{ scale: 0, x: 20 }}
                      className="w-full p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl flex items-center justify-between group"
                    >
                       <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl ${e.color} text-white flex items-center justify-center text-[10px] font-black shadow-lg`}>P{e.id}</div>
                        <span className="text-[10px] font-black uppercase dark:text-zinc-200">Waiting...</span>
                       </div>
                       <button onClick={() => removeEntity(e.id)} className="text-zinc-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-4 h-4" /></button>
                    </motion.div>
                 ))}
              </AnimatePresence>
              {entities.filter(e => e.status === "waiting").length === 0 && (
                <div className="mt-auto mb-auto flex flex-col items-center opacity-20">
                   <Activity className="w-12 h-12 text-zinc-300 mb-2" />
                   <span className="text-[9px] font-black uppercase">Queue Empty</span>
                </div>
              )}
           </div>
        </div>

        {/* Lock & Resource Bridge */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-12 relative">
           <div className="relative">
              <motion.div 
                animate={isLocked ? { rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] } : {}}
                className={`p-12 rounded-[56px] border-[12px] transition-all duration-500 ${isLocked ? "bg-rose-500/10 border-rose-500 text-rose-500 shadow-[0_30px_60px_-10px_rgba(244,63,94,0.4)]" : "bg-emerald-500/10 border-emerald-500 text-emerald-500 shadow-none border-dashed"}`}
              >
                 {isLocked ? <Lock className="w-20 h-20" /> : <Unlock className="w-20 h-20" />}
              </motion.div>
              <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-2xl transition-all ${isLocked ? "bg-rose-500 text-white" : "bg-emerald-500 text-white"}`}>
                 {isLocked ? "Locked" : "Unlocked"}
              </div>
           </div>

           <div className="text-center group">
              <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest mb-2 transition-colors group-hover:text-amber-500">Shared Counter</div>
              <div className="text-7xl font-black tabular-nums dark:text-white drop-shadow-2xl">{sharedValue}</div>
              <div className="text-[9px] font-bold text-zinc-500 uppercase mt-2 tracking-[0.3em]">Modified Assets</div>
           </div>
           
           <button onClick={addEntity} disabled={entities.length >= 7} className="px-6 py-3 rounded-2xl bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all active:scale-95 disabled:opacity-20 flex items-center gap-2">
             <Plus className="w-3 h-3" /> New Process
           </button>
        </div>

        {/* Critical Section Area */}
        <div className="lg:col-span-5 space-y-6">
           <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest text-center">Critical Section (CS)</div>
           <div className="relative h-full min-h-[350px] rounded-[56px] bg-zinc-950 border-8 border-rose-500/20 shadow-2xl p-10 flex flex-col items-center justify-center overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1/4 bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none" />
              
              <AnimatePresence>
                 {entities.filter(e => e.status === "critical").map((e) => (
                    <motion.div
                      key={e.id}
                      initial={{ scale: 0.8, opacity: 0, y: 50 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.8, opacity: 0, y: -50 }}
                      className="w-full max-w-[280px] p-6 rounded-[32px] bg-white border-2 border-zinc-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] z-10 flex items-center justify-between"
                    >
                       <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-2xl ${e.color} text-white shadow-lg`}>
                           <Zap className="w-5 h-5 fill-current animate-pulse text-white" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-rose-500 uppercase leading-none mb-1 ring-1 ring-rose-100 px-1.5 py-0.5 rounded italic">In Critical</span>
                           <span className="text-lg font-black text-zinc-900 uppercase italic leading-none">Process P{e.id}</span>
                        </div>
                       </div>
                    </motion.div>
                 ))}
              </AnimatePresence>

              {/* Race Condition Warning */}
              {!useLock && entities.filter(e => e.status === "critical").length > 1 && (
                <div className="absolute inset-0 bg-rose-600/20 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center animate-pulse p-10 text-center">
                   <ShieldAlert className="w-16 h-16 text-rose-100 mb-4" />
                   <h5 className="text-white text-xl font-black uppercase tracking-tighter mb-2 italic shadow-lg">Race Condition Danger!</h5>
                   <p className="text-rose-100 text-[10px] font-bold leading-relaxed break-keep">여러 프로세스가 동시에 자원을 수정하고 있습니다. 데이터 무결성이 더 이상 보장되지 않습니다!</p>
                </div>
              )}

              {entities.filter(e => e.status === "critical").length === 0 && (
                <div className="flex flex-col items-center opacity-10">
                   <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                   <span className="text-[10px] font-black uppercase tracking-[0.3em]">Isolated & Safe</span>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Modern Explainer */}
      <div className="mt-16 grid grid-cols-1 xl:grid-cols-2 gap-12">
         <div className="p-10 rounded-[48px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500 opacity-5 blur-3xl transition-transform group-hover:scale-150" />
            <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight mb-4 flex items-center gap-3">
               <Zap className="w-6 h-6 text-rose-500" /> 경쟁 조건의 가시화
            </h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               실생활에서 한 칸 뿐인 화장실에 여러 명이 동시에 들어가려 하면 혼란이 생기는 것과 같습니다. **Locking이 꺼진 상태**에서는 자원 값(`sharedValue`)이 불규칙하게 튀거나 예상치 못한 결과가 나오는 경쟁 조건이 발생합니다.
            </p>
         </div>
         <div className="p-10 rounded-[48px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-5 blur-3xl transition-transform group-hover:scale-150" />
            <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight mb-4 flex items-center gap-3">
               <Lock className="w-6 h-6 text-emerald-500" /> 뮤텍스(Mutex)의 마법
            </h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               **Mutex Lock**은 &apos;열쇠&apos;와 같습니다. 임계 구역에 들어가는 첫 번째 프로세스가 열쇠를 쥐고 문을 잠그면, 다른 프로세스들은 문 밖(Queue)에서 기다려야 합니다. 이를 통해 데이터의 일관성과 무결성을 완벽하게 보장합니다.
            </p>
         </div>
      </div>
    </div>
  );
}
