"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, Pause, RotateCcw, Plus, Trash2, 
  Settings, Activity, Clock, BarChart3,
  ChevronLeft, ChevronRight, Zap, Info,
  Cpu
} from "lucide-react";

/**
 * 프로젝트형 CPU 스케줄링 시뮬레이터 (SchedulingSimulator v3)
 * - FCFS, SJF, RR, SRTF, MLFQ 지원
 * - 최대 7개 프로세스 동시 관리
 * - 사용자 정의 Arrival/Burst Time 지원 (Arrival 0 입력 시 랜덤화)
 * - 실시간 간트 차트 및 지표 분석 (Live Avg Wait)
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

type Algorithm = "FCFS" | "SJF" | "RR" | "SRTF" | "MLFQ";

interface Process {
  id: number;
  arrivalTime: number;
  burstTime: number;
  remainingTime: number;
  priority: number; // 0 (High) ~ 2 (Low) for MLFQ
  color: string;
  completedTime?: number;
  startTime?: number;
}

const COLORS = [
  "bg-blue-500", "bg-rose-500", "bg-emerald-500", "bg-amber-500", 
  "bg-indigo-500", "bg-violet-500", "bg-cyan-500"
];

export default function SchedulingSimulator() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("FCFS");
  const [processes, setProcesses] = useState<Process[]>([
    { id: 1, arrivalTime: 0, burstTime: 5, remainingTime: 5, priority: 0, color: COLORS[0] },
    { id: 2, arrivalTime: 2, burstTime: 3, remainingTime: 3, priority: 0, color: COLORS[1] }
  ]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [ganttChart, setGanttChart] = useState<{ pid: number, time: number }[]>([]);
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [newBurst, setNewBurst] = useState(5);
  const [newArrival, setNewArrival] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const reset = () => {
    setCurrentTime(0);
    setIsPlaying(false);
    setGanttChart([]);
    setProcesses(prev => prev.map(p => ({ ...p, remainingTime: p.burstTime, completedTime: undefined, startTime: undefined })));
  };

  const addProcess = () => {
    if (processes.length < 7) {
      const id = processes.length > 0 ? Math.max(...processes.map(p => p.id)) + 1 : 1;
      // 0 입력 시 랜덤화 (1 ~ 8 사이)
      const arrival = newArrival === 0 ? Math.floor(Math.random() * 8) + 1 : newArrival;
      setProcesses([...processes, {
        id,
        arrivalTime: arrival,
        burstTime: newBurst,
        remainingTime: newBurst,
        priority: 0,
        color: COLORS[processes.length % COLORS.length]
      }]);
    }
  };

  const removeProcess = (id: number) => {
    setProcesses(processes.filter(p => p.id !== id));
    reset();
  };

  const getLastRunLength = useCallback((pid: number) => {
    let count = 0;
    for (let i = ganttChart.length - 1; i >= 0; i--) {
      if (ganttChart[i].pid === pid) count++;
      else break;
    }
    return count;
  }, [ganttChart]);

  const step = useCallback(() => {
    const unfinished = processes.filter(p => p.remainingTime > 0 && p.arrivalTime <= currentTime);
    
    if (unfinished.length === 0) {
      if (processes.every(p => p.remainingTime === 0)) {
         // Auto-restart for continuous looping
         reset();
         return;
      }
      setCurrentTime(prev => prev + 1);
      return;
    }

    let selected: Process | null = null;

    if (algorithm === "FCFS") {
      selected = unfinished.sort((a, b) => a.arrivalTime - b.arrivalTime)[0];
    } else if (algorithm === "SJF") {
      selected = unfinished.sort((a, b) => a.burstTime - b.burstTime)[0];
    } else if (algorithm === "RR") {
      const lastPid = ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].pid : -1;
      const lastWasIncomplete = unfinished.some(p => p.id === lastPid);
      const lastRunLength = getLastRunLength(lastPid);
      if (lastWasIncomplete && lastRunLength < timeQuantum) {
         selected = unfinished.find(p => p.id === lastPid)!;
      } else {
         const idx = unfinished.findIndex(p => p.id === lastPid);
         selected = unfinished[(idx + 1) % unfinished.length];
      }
    } else if (algorithm === "SRTF") {
      selected = unfinished.sort((a, b) => a.remainingTime - b.remainingTime)[0];
    } else if (algorithm === "MLFQ") {
      const q0 = unfinished.filter(p => p.priority === 0);
      const q1 = unfinished.filter(p => p.priority === 1);
      const q2 = unfinished.filter(p => p.priority === 2);
      if (q0.length > 0) selected = q0[0];
      else if (q1.length > 0) selected = q1[0];
      else selected = q2[0];
    }

    if (selected) {
      setGanttChart(prev => [...prev, { pid: selected!.id, time: currentTime }]);
      setProcesses(prev => prev.map(p => {
        if (p.id === selected!.id) {
          const newRem = p.remainingTime - 1;
          const statusUpdate: Partial<Process> = { remainingTime: newRem };
          if (newRem === 0) statusUpdate.completedTime = currentTime + 1;
          if (algorithm === "MLFQ" && p.priority < 2 && Math.random() < 0.2) {
             statusUpdate.priority = p.priority + 1;
          }
          return { ...p, ...statusUpdate };
        }
        return p;
      }));
      setCurrentTime(prev => prev + 1);
    }
  }, [processes, currentTime, algorithm, ganttChart, timeQuantum, getLastRunLength]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(step, 1000 / speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, speed, step]);

  // Statistics - Live Logic
  const getAvgWait = () => {
     const finishedCount = processes.filter(p => p.remainingTime === 0).length;
     if (finishedCount === 0) return "In Progress...";
     const totalWait = processes.reduce((acc, p) => {
        if (p.remainingTime === 0) {
           return acc + (p.completedTime! - p.arrivalTime - p.burstTime);
        }
        // If not finished, estimate current wait
        return acc + Math.max(0, currentTime - p.arrivalTime - (p.burstTime - p.remainingTime));
     }, 0);
     return (totalWait / processes.length).toFixed(1) + "s";
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Instruction Scheduling
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <BarChart3 className="w-8 h-8 text-blue-500" />
            CPU 스케줄링 시뮬레이터
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">다양한 스케줄링 알고리즘이 처리량과 대기 시간에 미치는 영향을 실시간으로 분석합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl mr-2">
              {(["FCFS", "SJF", "SRTF", "RR", "MLFQ"] as Algorithm[]).map(alg => (
                <button
                  key={alg}
                  onClick={() => { setAlgorithm(alg); reset(); }}
                  className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all ${
                    algorithm === alg ? "bg-white dark:bg-zinc-900 text-blue-600 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                  }`}
                >
                  {alg}
                </button>
              ))}
           </div>
           
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={() => { setIsPlaying(false); step(); }} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-blue-600 text-white"}`}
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
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
           </div>
           
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="px-4 text-[11px] font-black text-zinc-400 tabular-nums">
              t = {currentTime}s
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
        {/* Input & Stats */}
        <div className="xl:col-span-4 space-y-8">
           <div className="p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm">
              <h4 className="flex items-center gap-2 text-[10px] font-black uppercase mb-8 text-zinc-400 tracking-widest">
                 <Plus className="w-4 h-4 text-blue-500" /> New Process
              </h4>
              <div className="grid grid-cols-2 gap-4 mb-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Arrival</label>
                    <input 
                      type="number" value={newArrival} onChange={e => setNewArrival(Number(e.target.value))}
                      className="w-full bg-white dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-black focus:border-blue-500 outline-none transition-all"
                    />
                    <p className="text-[8px] text-zinc-400 ml-1">0 = Randomized</p>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Burst</label>
                    <input 
                      type="number" value={newBurst} onChange={e => setNewBurst(Number(e.target.value))}
                      className="w-full bg-white dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-black focus:border-blue-500 outline-none transition-all"
                    />
                 </div>
              </div>
              <button 
                onClick={addProcess}
                disabled={processes.length >= 7}
                className="w-full py-5 rounded-[24px] bg-zinc-900 text-white text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl disabled:opacity-30"
              >
                 Add to Queue ({processes.length}/7)
              </button>
           </div>

           <div className="p-8 rounded-[40px] bg-indigo-600 text-white shadow-2xl relative overflow-hidden group">
              <Activity className="absolute bottom-[-30px] right-[-30px] w-48 h-48 opacity-10 rotate-12 group-hover:rotate-45 transition-all duration-1000" />
              <div className="relative z-10">
                 <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Scheduling Metrics</div>
                 <div className="text-4xl font-black mb-8 italic">Avg. Wait: {getAvgWait()}</div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/10">
                       <span className="text-[8px] font-black uppercase opacity-60 block mb-1">Total Cycles</span>
                       <span className="text-lg font-black">{currentTime}</span>
                    </div>
                    <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/10">
                       <span className="text-[8px] font-black uppercase opacity-60 block mb-1">Queue Size</span>
                       <span className="text-lg font-black">{processes.filter(p => !p.completedTime).length}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Simulation Main */}
        <div className="xl:col-span-8 space-y-12">
           {/* Active Process Visualization */}
           <div className="flex flex-wrap gap-4">
              {processes.map(p => (
                <div key={p.id} className={`group relative p-6 rounded-[32px] border-2 transition-all duration-500 ${p.remainingTime === 0 ? "border-zinc-100 dark:border-zinc-800 opacity-30 shadow-none scale-95" : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl"}`}>
                   <div className="flex items-center justify-between mb-4">
                      <div className={`w-10 h-10 rounded-2xl ${p.color} flex items-center justify-center text-white text-xs font-black shadow-lg`}>P{p.id}</div>
                      <button onClick={() => removeProcess(p.id)} className="text-zinc-200 hover:text-rose-500 transition-all p-1 opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></button>
                   </div>
                   <div className="space-y-1 mb-4">
                      <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
                         <span>Arrival</span>
                         <span className="text-zinc-800 dark:text-zinc-200 tabular-nums">{p.arrivalTime}s</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
                         <span>Remaining</span>
                         <span className="text-zinc-800 dark:text-zinc-200 tabular-nums">{p.remainingTime}s</span>
                      </div>
                   </div>
                   <div className="h-1.5 w-full bg-zinc-50 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: `${(p.remainingTime / p.burstTime) * 100}%` }}
                        className={`h-full ${p.color}`}
                      />
                   </div>
                </div>
              ))}
           </div>

           {/* Live Gantt Chart */}
           <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase text-zinc-400 flex items-center gap-3 tracking-[0.2em]">
                 <BarChart3 className="w-4 h-4 text-blue-500" /> Live Gantt Visualization
              </h4>
              <div className="relative p-3 rounded-[32px] bg-zinc-900 border-4 border-zinc-800 shadow-2xl overflow-hidden">
                 <div className="flex items-stretch h-20 gap-0.5 overflow-x-auto min-h-[80px] custom-scrollbar">
                    {ganttChart.map((step, i) => (
                      <motion.div 
                        key={i}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        className={`flex-none w-8 rounded-lg ${processes.find(p => p.id === step.pid)?.color} flex items-center justify-center text-[10px] font-black text-white`}
                      >
                         P{step.pid}
                      </motion.div>
                    ))}
                    {ganttChart.length === 0 && <div className="flex-1 flex items-center justify-center text-[10px] font-black text-zinc-700 uppercase italic tracking-widest">Idle - No Execution Recorded</div>}
                 </div>
              </div>
           </div>

           {/* Explainer Box */}
           <div className="p-10 rounded-[48px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-8 relative overflow-hidden group">
              <div className="p-5 rounded-[32px] bg-white dark:bg-zinc-800 shadow-2xl transition-transform group-hover:scale-110">
                 <Info className="w-8 h-8 text-blue-500" />
              </div>
              <div className="space-y-4">
                 <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight">{algorithm} 알고리즘 핵심 원리</h4>
                 <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
                    {algorithm === "FCFS" && "First-Come, First-Served: 가장 먼저 도착한 프로세스에게 CPU를 할당합니다. 단순하지만 긴 작업이 앞에 있으면 뒤의 짧은 작업들이 오래 기다리는 호송 효과(Convoy Effect)가 발생합니다."}
                    {algorithm === "SJF" && "Shortest Job First: 실행 시간이 가장 짧은 작업을 먼저 선택합니다. 평균 대기 시간을 줄이는 데 최적이지만, 긴 작업이 계속해서 밀리는 기아(Starvation) 현상이 일어날 수 있습니다."}
                    {algorithm === "SRTF" && "Shortest Remaining Time First: SJF의 선점 버전입니다. 더 짧은 남은 시간을 가진 프로세스가 도착하면 즉시 문맥 교환이 발생합니다."}
                    {algorithm === "RR" && `Round Robin: 시분할 시스템의 기반입니다. 모든 프로세스에게 ${timeQuantum}초의 자원 이용 기회를 순차적으로 부여합니다.`}
                    {algorithm === "MLFQ" && "Multi-Level Feedback Queue: 프로세스의 행동 패턴(CPU-bound vs I/O-bound)에 따라 우선순위 큐를 이동시키며 처리 효율을 극대화합니다."}
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
