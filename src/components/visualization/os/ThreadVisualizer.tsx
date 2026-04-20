"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, User, Cpu, Database, 
  Play, Pause, 
  ChevronRight, RotateCcw, Zap, Info,
  Plus, Trash2
} from "lucide-react";

/**
 * 프로젝트형 쓰레드 시뮬레이터 (ThreadVisualizer)
 * - 단일 프로세스 내 다중 쓰레드 실행 시각화
 * - 공유 자원(Code, Data, Heap) vs 개별 자원(Stack, PC, Regs) 구분
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

interface Thread {
  id: number;
  pc: string;
  regs: string;
  stack: string;
  status: "running" | "ready";
  color: string;
}

const THREAD_COLORS = ["text-blue-500", "text-rose-500", "text-emerald-500", "text-amber-500"];
const BG_COLORS = ["bg-blue-500", "bg-rose-500", "bg-emerald-500", "bg-amber-500"];

export default function ThreadVisualizer() {
  const [threads, setThreads] = useState<Thread[]>([
    { id: 1, pc: "0x10A", regs: "R1:5", stack: "STK_1", status: "running", color: THREAD_COLORS[0] }
  ]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [activeThreadIdx, setActiveThreadIdx] = useState(0);

  const addThread = () => {
    if (threads.length < 4) {
      const id = threads.length + 1;
      setThreads([...threads, {
        id,
        pc: `0x${Math.floor(Math.random() * 900 + 100).toString(16).toUpperCase()}`,
        regs: `R1:${Math.floor(Math.random() * 10)}`,
        stack: `STK_${id}`,
        status: "ready",
        color: THREAD_COLORS[threads.length]
      }]);
    }
  };

  const removeThread = (id: number) => {
    if (threads.length > 1) {
      setThreads(threads.filter(t => t.id !== id));
      setActiveThreadIdx(0);
    }
  };

  const nextStep = useCallback(() => {
    setActiveThreadIdx(prev => (prev + 1) % threads.length);
  }, [threads.length]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && threads.length > 0) {
      interval = setInterval(nextStep, 2000 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed, threads.length, nextStep]);

  const reset = () => {
    setIsPlaying(false);
    setActiveThreadIdx(0);
    setThreads([{ id: 1, pc: "0x10A", regs: "R1:5", stack: "STK_1", status: "running", color: THREAD_COLORS[0] }]);
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Lightweight Process
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <Users className="w-8 h-8 text-cyan-500" />
            멀티쓰레드 아키텍처
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">단일 프로세스 환경에서 여러 쓰레드가 자원을 어떻게 나누고 공존하는지 확인합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <button onClick={addThread} disabled={threads.length >= 4} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter bg-zinc-900 text-white disabled:opacity-20 transition-all flex items-center gap-2">
             <Plus className="w-3 h-3" /> Add Thread ({threads.length}/4)
           </button>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={nextStep} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-cyan-600 text-white"}`}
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
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
        {/* Process Frame */}
        <div className="xl:col-span-8 relative p-12 rounded-[56px] border-8 border-dashed border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-900/20">
           <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase text-zinc-300 tracking-[0.5em] italic">Process Address Space</div>
           
           <div className="flex flex-col gap-12">
              {/* Shared Resources Box */}
              <div className="relative p-10 rounded-[40px] bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col items-center gap-6">
                 <div className="absolute top-4 left-6 flex items-center gap-2">
                    <Database className="w-3 h-3 text-cyan-500" />
                    <span className="text-[10px] font-black uppercase text-zinc-400">Shared Segment</span>
                 </div>
                 
                 <div className="flex flex-wrap justify-center gap-5 mt-4">
                    {["CODE", "DATA", "HEAP"].map(resource => (
                       <div key={resource} className="px-10 py-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border-2 border-zinc-100 dark:border-zinc-800 flex items-center gap-3 group">
                          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                          <span className="text-xs font-black text-zinc-600 dark:text-zinc-200">{resource}</span>
                       </div>
                    ))}
                 </div>
                 <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest break-keep">모든 쓰레드가 이 영역의 자원을 자유롭게 공유합니다.</p>
              </div>

              {/* Individual Threads Area */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <AnimatePresence>
                    {threads.map((t, idx) => (
                       <motion.div
                         key={t.id}
                         initial={{ opacity: 0, scale: 0.9, y: 30 }}
                         animate={{ 
                           opacity: 1, 
                           scale: idx === activeThreadIdx ? 1.05 : 1, 
                           y: 0,
                           backgroundColor: idx === activeThreadIdx ? "rgba(6, 182, 212, 0.05)" : "transparent"
                         }}
                         exit={{ opacity: 0, scale: 0.9, y: 30 }}
                         className={`relative p-8 rounded-[36px] border-4 transition-all duration-500 ${idx === activeThreadIdx ? "border-cyan-500 shadow-2xl z-10" : "border-zinc-100 dark:border-zinc-800 opacity-60"}`}
                       >
                          <div className="flex items-center justify-between mb-6">
                             <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-2xl ${BG_COLORS[threads.indexOf(t)]} text-white`}>
                                   <User className="w-4 h-4" />
                                </div>
                                <div>
                                   <div className="text-[10px] font-black uppercase text-zinc-400 leading-none">Thread ID</div>
                                   <div className="text-sm font-black dark:text-white italic">#000{t.id}</div>
                                </div>
                             </div>
                             <button onClick={() => removeThread(t.id)} className="text-zinc-300 hover:text-rose-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                          </div>

                          <div className="space-y-3">
                             <div className="grid grid-cols-2 gap-3">
                                <div className="bg-zinc-100 dark:bg-white/5 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                   <span className="text-[9px] font-black text-zinc-400 uppercase block mb-1">PC</span>
                                   <span className="text-xs font-mono font-bold dark:text-white">{t.pc}</span>
                                </div>
                                <div className="bg-zinc-100 dark:bg-white/5 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                   <span className="text-[9px] font-black text-zinc-400 uppercase block mb-1">REGS</span>
                                   <span className="text-xs font-mono font-bold dark:text-white">{t.regs}</span>
                                </div>
                                <div className="col-span-2 bg-zinc-100 dark:bg-white/5 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                   <span className="text-[9px] font-black text-zinc-400 uppercase block mb-1">Private STACK</span>
                                   <span className="text-xs font-mono font-bold text-cyan-500">{t.stack}</span>
                                </div>
                             </div>
                          </div>
                          
                          {idx === activeThreadIdx && (
                            <motion.div 
                              animate={{ x: [0, 5, 0] }} 
                              transition={{ repeat: Infinity }}
                              className="absolute -top-3 right-8 bg-cyan-600 text-white text-[8px] px-3 py-1 rounded-full font-black flex items-center gap-1 shadow-lg"
                            >
                               <Zap className="w-2 h-2 fill-current" />
                               CPU EXECUTING
                            </motion.div>
                          )}
                       </motion.div>
                    ))}
                 </AnimatePresence>
              </div>
           </div>
        </div>

        {/* Legend / Info */}
        <div className="xl:col-span-4 space-y-8">
           <div className="p-8 rounded-[40px] bg-zinc-900 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500 opacity-10 blur-3xl" />
              <div className="relative z-10">
                 <h4 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-6 flex items-center gap-2 italic">
                    <Cpu className="w-5 h-5" /> TCB vs PCB
                 </h4>
                 <div className="space-y-6">
                    <div className="p-5 rounded-3xl bg-white/5 border border-white/10 break-keep">
                       <span className="text-[10px] font-black text-cyan-500 uppercase block mb-2">공유 영역 (Shared)</span>
                       <p className="text-[11px] font-medium leading-relaxed opacity-70">프로세스에 할당된 메모리 공간을 모든 쓰레드가 함께 사용하여 통신 비용이 매우 저렴합니다.</p>
                    </div>
                    <div className="p-5 rounded-3xl bg-white/5 border border-white/10 break-keep">
                       <span className="text-[10px] font-black text-rose-500 uppercase block mb-2">독립 영역 (Private)</span>
                       <p className="text-[11px] font-medium leading-relaxed opacity-70">각 쓰레드는 고유한 PC와 레지스터 세트, 스택을 가지며 이를 통해 서로 다른 코드 분기를 독립적으로 실행합니다.</p>
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-8 rounded-[40px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex items-start gap-4">
              <div className="p-3 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 rounded-2xl">
                 <Info className="w-6 h-6" />
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
                 쓰레드는 &quot;프로세스 내의 실행 흐름&quot;입니다. PCB(Process Control Block)가 프로세스 정보를 담듯, 각 쓰레드는 <b>TCB(Thread Control Block)</b>를 통해 관리됩니다.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
