"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Circle, Play, Timer, Ban, CheckCircle2, 
  ArrowRight, Info, Zap, Activity, 
  Layers, LogOut, PauseCircle, ChevronLeft, ChevronRight, Pause, RotateCcw
} from "lucide-react";

/**
 * 고도화된 프로세스 상태 전이 다이어그램 (ProcessStateDiagram v3)
 * - 7단계 상태 모델 (Suspend 포함)
 * - 요청된 다이아몬드/원형 배치 토폴로지
 * - 수동 노드 클릭으로 상태 변경 가능
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

type State = "New" | "Ready" | "Running" | "Waiting" | "Terminated" | "Ready-Suspend" | "Block-Suspend";

interface Process {
  id: number;
  state: State;
  color: string;
}

// 요청된 레이아웃 좌표 (중앙 0,0 기준)
const STATES_CONFIG: Record<State, { x: number, y: number, color: string, icon: any, label: string }> = {
  "New": { x: -350, y: -80, color: "zinc", icon: Circle, label: "New" },
  "Ready": { x: -120, y: -80, color: "blue", icon: Timer, label: "Ready" },
  "Running": { x: 120, y: -80, color: "amber", icon: Zap, label: "Running" },
  "Terminated": { x: 350, y: -80, color: "emerald", icon: CheckCircle2, label: "Terminated" },
  "Waiting": { x: 0, y: 60, color: "rose", icon: Ban, label: "Waiting" },
  "Ready-Suspend": { x: -120, y: 180, color: "indigo", icon: PauseCircle, label: "Ready-Suspend" },
  "Block-Suspend": { x: 120, y: 180, color: "violet", icon: Layers, label: "Block-Suspend" },
};

const PROCESS_COLORS = ["bg-blue-500", "bg-rose-500", "bg-emerald-500", "bg-amber-500", "bg-indigo-500", "bg-violet-500", "bg-cyan-500"];

export default function ProcessStateDiagram() {
  const [processes, setProcesses] = useState<Process[]>([
    { id: 1, state: "New", color: PROCESS_COLORS[0] }
  ]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const addProcess = () => {
    if (processes.length < 7) {
      setProcesses(prev => [...prev, { 
        id: prev.length + 1, 
        state: "New", 
        color: PROCESS_COLORS[prev.length % PROCESS_COLORS.length] 
      }]);
    }
  };

  const stepSimulation = () => {
    setProcesses(prev => prev.map(p => {
      const nextState = getNextState(p.state);
      return { ...p, state: nextState };
    }));
  };

  const getNextState = (current: State): State => {
    const dice = Math.random();
    switch (current) {
      case "New": return "Ready";
      case "Ready": return "Running";
      case "Running": 
        if (dice < 0.1) return "Terminated";
        if (dice < 0.4) return "Ready"; 
        if (dice < 0.7) return "Waiting"; 
        return "Running";
      case "Waiting": 
        if (dice < 0.3) return "Block-Suspend";
        if (dice < 0.7) return "Ready";
        return "Waiting";
      case "Block-Suspend":
        if (dice < 0.4) return "Ready-Suspend";
        if (dice < 0.7) return "Waiting";
        return "Block-Suspend";
      case "Ready-Suspend":
        if (dice < 0.5) return "Ready";
        if (dice < 0.7) return "Block-Suspend";
        return "Ready-Suspend";
      case "Terminated": return "New";
      default: return "Ready";
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(stepSimulation, 2000 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const handleNodeClick = (clickedState: State) => {
    setIsPlaying(false); // 수동 조작 시 자동 재생 정지
    setProcesses(prev => {
       // 가장 최근에 움직인 프로세스나 첫 번째 프로세스를 해당 상태로 이동
       const next = [...prev];
       next[0] = { ...next[0], state: clickedState };
       return next;
    });
  };

  const reset = () => {
    setIsPlaying(false);
    setProcesses([{ id: 1, state: "New", color: PROCESS_COLORS[0] }]);
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Process Lifecycle
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <Activity className="w-8 h-8 text-emerald-500" />
            7-단계 프로세스 상태 전이
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">보류(Suspend) 상태를 포함한 프로세스의 복잡한 생명 주기를 수동 또는 자동으로 탐색합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <button onClick={addProcess} disabled={processes.length >= 7} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter bg-zinc-900 text-white disabled:opacity-20 transition-all">Add Proc ({processes.length}/7)</button>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={stepSimulation} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-emerald-600 text-white"}`}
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
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
           </div>
        </div>
      </div>

      <div className="relative h-[600px] flex items-center justify-center">
        {/* Connection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20 dark:opacity-40" viewBox="-500 -300 1000 600">
           <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                 <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
              </marker>
           </defs>
           <g className="text-zinc-300 dark:text-zinc-800" stroke="currentColor" strokeWidth="2" fill="none">
              {/* New -> Ready */}
              <path d="M -350 -80 L -120 -80" markerEnd="url(#arrow)" />
              {/* Ready <-> Running */}
              <path d="M -120 -90 L 120 -90" markerEnd="url(#arrow)" />
              <path d="M 120 -70 L -120 -70" markerEnd="url(#arrow)" />
              {/* Running -> Terminated */}
              <path d="M 120 -80 L 350 -80" markerEnd="url(#arrow)" />
              {/* Running -> Waiting */}
              <path d="M 120 -40 L 40 40" markerEnd="url(#arrow)" />
              {/* Ready -> Waiting (maybe?) - focus on user's drawing */}
              <path d="M -120 -40 L -40 40" markerEnd="url(#arrow)" />
              {/* Waiting -> Ready */}
              <path d="M 0 60 Q -60 0 -120 -40" markerEnd="url(#arrow)" />
              {/* Waiting -> BlockSuspend */}
              <path d="M 40 80 L 100 140" markerEnd="url(#arrow)" />
              {/* Ready -> ReadySuspend */}
              <path d="M -120 -40 L -120 140" markerEnd="url(#arrow)" />
              {/* BlockSuspend <-> ReadySuspend */}
              <path d="M 80 180 L -80 180" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
           </g>
        </svg>

        {/* State Nodes */}
        {Object.entries(STATES_CONFIG).map(([state, config]) => {
          const isOccupied = processes.some(p => p.state === state);
          return (
            <motion.div
              key={state}
              initial={false}
              animate={{ 
                x: config.x, 
                y: config.y,
                scale: isOccupied ? 1.1 : 1,
              }}
              onClick={() => handleNodeClick(state as State)}
              className={`absolute w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center bg-white dark:bg-zinc-900 z-10 shadow-2xl cursor-pointer transition-all duration-500 overflow-visible ${
                isOccupied ? `border-${config.color}-500 ring-8 ring-${config.color}-500/10` : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-200"
              }`}
            >
              <config.icon className={`w-8 h-8 mb-2 ${isOccupied ? `text-${config.color}-500` : "text-zinc-200"}`} />
              <span className={`text-[10px] font-black uppercase tracking-tighter text-center leading-none break-keep px-2 ${isOccupied ? "text-zinc-900 dark:text-white" : "text-zinc-300"}`}>
                 {config.label}
              </span>
              
              {/* Process Dot Group */}
              <div className="absolute -bottom-4 flex -space-x-2">
                 <AnimatePresence>
                    {processes.filter(p => p.state === state).map((p, i) => (
                      <motion.div
                        key={p.id}
                        layoutId={`proc-${p.id}`}
                        initial={{ scale: 0, y: 10 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0, y: 10 }}
                        className={`w-5 h-5 rounded-full border-2 border-white dark:border-zinc-900 shadow-xl ${p.color} flex items-center justify-center text-[8px] font-black text-white`}
                      >
                         {p.id}
                      </motion.div>
                    ))}
                 </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Manual Guide */}
      <div className="mt-12 p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-6 relative group overflow-hidden">
         <div className="p-4 rounded-3xl bg-white dark:bg-zinc-800 shadow-xl transition-transform group-hover:scale-110">
            <Info className="w-6 h-6 text-emerald-500" />
         </div>
         <div className="space-y-2">
            <h4 className="text-sm font-black dark:text-white uppercase tracking-tight break-keep italic">Interactive State Exploration</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               자동 재생 모드 외에도 **노드를 직접 클릭**하여 선택된 프로세스를 특정 상태로 강제 이동시킬 수 있습니다. 특히 **보류(Suspend)** 상태로 이동하면 메모리와 디스크 간의 스왑(Swap) 발생 원리를 더 명확히 관찰할 수 있습니다.
            </p>
         </div>
      </div>
    </div>
  );
}
