"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, Pause, RotateCcw, Plus, Trash2, 
  Settings, Activity, Clock, BarChart3,
  ChevronLeft, ChevronRight, Zap, Info,
  Cpu, HardDrive, LayoutGrid
} from "lucide-react";

/**
 * 시스템 발전사 작업 시뮬레이터 (JobSimulator)
 * - Batch, Multiprogramming, Time-sharing, Multi-processing (2 CPUs) 비교
 * - "Job" 단위 작업 관리
 * - Burst Time 및 I/O Wait 설정 가능
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

type OSMode = "Batch" | "Multiprogramming" | "TimeSharing" | "MultiProcessing";

interface Job {
  id: number;
  burstTime: number;
  ioWait: number; // I/O를 만났을 때 대기 시간
  ioAt: number;   // 대략 언제 I/O가 발생하는지 (burstTime 중 어느 시점)
  remainingTime: number;
  currentIoWait: number;
  status: "ready" | "running" | "waiting" | "completed";
  color: string;
}

const COLORS = ["bg-blue-500", "bg-rose-500", "bg-emerald-500", "bg-amber-500", "bg-indigo-500", "bg-violet-500", "bg-cyan-500"];

export default function JobSimulator() {
  const [mode, setMode] = useState<OSMode>("Batch");
  const [jobs, setJobs] = useState<Job[]>([
    { id: 1, burstTime: 6, ioWait: 4, ioAt: 2, remainingTime: 6, currentIoWait: 0, status: "ready", color: COLORS[0] },
    { id: 2, burstTime: 4, ioWait: 2, ioAt: 1, remainingTime: 4, currentIoWait: 0, status: "ready", color: COLORS[1] }
  ]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quantum, setQuantum] = useState(2);
  const [newBurst, setNewBurst] = useState(5);
  const [newIo, setNewIo] = useState(2);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const reset = () => {
    setCurrentTime(0);
    setIsPlaying(false);
    setJobs(prev => prev.map(j => ({ ...j, remainingTime: j.burstTime, currentIoWait: 0, status: "ready" })));
  };

  const addJob = () => {
    if (jobs.length < 7) {
      const id = jobs.length + 1;
      setJobs([...jobs, {
        id,
        burstTime: newBurst,
        ioWait: newIo,
        ioAt: Math.floor(newBurst / 2),
        remainingTime: newBurst,
        currentIoWait: 0,
        status: "ready",
        color: COLORS[jobs.length % COLORS.length]
      }]);
    }
  };

  const step = () => {
    setJobs(prev => {
      let nextJobs = [...prev];
      
      // Update I/O Waiting status for all waiting jobs
      nextJobs = nextJobs.map(j => {
        if (j.status === "waiting") {
          const newIoWait = j.currentIoWait - 1;
          if (newIoWait <= 0) return { ...j, status: "ready", currentIoWait: 0 };
          return { ...j, currentIoWait: newIoWait };
        }
        return j;
      });

      // Selection Logic based on Mode
      const readyJobs = nextJobs.filter(j => j.status === "ready");
      const runningJobs = nextJobs.filter(j => j.status === "running");

      if (mode === "Batch") {
        // Serial entry: Only one job at a time, strictly.
        if (runningJobs.length === 0) {
           const nextOne = nextJobs.find(j => j.status === "ready");
           if (nextOne) nextOne.status = "running";
        }
      } else if (mode === "Multiprogramming") {
        // CPU context switches when one blocks for I/O
        if (runningJobs.length === 0 && readyJobs.length > 0) {
           readyJobs[0].status = "running";
        }
      } else if (mode === "TimeSharing") {
        // Simple Round Robin emulation
        if (runningJobs.length === 0 && readyJobs.length > 0) {
           readyJobs[0].status = "running";
        } else if (runningJobs.length > 0 && currentTime % quantum === 0) {
           // Force preemption
           const current = runningJobs[0];
           current.status = "ready";
           const idx = nextJobs.indexOf(current);
           const nextIndex = (idx + 1) % nextJobs.length;
           // This is simplified RR
           const actualNext = nextJobs.find((j, i) => i >= nextIndex && j.status === "ready") || nextJobs.find(j => j.status === "ready");
           if (actualNext) actualNext.status = "running";
           else current.status = "running";
        }
      } else if (mode === "MultiProcessing") {
        // 2 CPUs: Can have up to 2 running jobs
        if (runningJobs.length < 2 && readyJobs.length > 0) {
           readyJobs[0].status = "running";
           if (readyJobs.length > 1 && runningJobs.length === 0) readyJobs[1].status = "running";
        }
      }

      // Execute Running Jobs
      nextJobs = nextJobs.map(j => {
        if (j.status === "running") {
           const nextRem = j.remainingTime - 1;
           if (nextRem <= 0) return { ...j, remainingTime: 0, status: "completed" };
           
           // I/O Interruption check
           if (j.burstTime - nextRem === j.ioAt && j.ioWait > 0) {
              return { ...j, remainingTime: nextRem, status: "waiting", currentIoWait: j.ioWait };
           }
           return { ...j, remainingTime: nextRem };
        }
        return j;
      });

      return nextJobs;
    });
    setCurrentTime(prev => prev + 1);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(step, 1000 / speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, speed, mode, currentTime]);

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-2xl max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="px-10 py-8 border-b border-zinc-100 dark:border-zinc-800 flex flex-col xl:flex-row xl:items-center gap-8 justify-between bg-zinc-50/50 dark:bg-zinc-900/30">
        <div className="flex items-center gap-5">
          <div className="p-4 rounded-[24px] bg-zinc-900 text-white shadow-2xl">
             <LayoutGrid className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 italic break-keep">System Evolution Job Simulator</h3>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mt-1 break-keep">초기 배치(Batch)부터 현대 멀티 프로세싱까지의 작업 실행 흐름 비교</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl">
           <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
              {(["Batch", "Multiprogramming", "TimeSharing", "MultiProcessing"] as OSMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); reset(); }}
                  className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all ${
                    mode === m ? "bg-white dark:bg-zinc-900 text-blue-600 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                  }`}
                >
                  {m === "TimeSharing" ? "Time-sharing" : m === "MultiProcessing" ? "Multi-Proc (2 CPU)" : m}
                </button>
              ))}
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"><RotateCcw className="w-4 h-4 text-zinc-400" /></button>
              <button onClick={() => { setIsPlaying(false); step(); }} className="p-3 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"><ChevronRight className="w-5 h-5 text-zinc-500" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-blue-600 text-white"}`}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex flex-col gap-1 min-w-[80px]">
              <div className="flex justify-between text-[9px] font-black uppercase text-zinc-400">
                 <span>Speed</span>
                 <span>{speed}x</span>
              </div>
              <input 
                type="range" min="0.1" max="1.5" step="0.1" 
                value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
           </div>
           <div className="px-4 text-[11px] font-black text-zinc-400 tabular-nums">
              Time: t={currentTime}s
           </div>
        </div>
      </div>

      <div className="p-10 md:p-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
           {/* Job Controls */}
           <div className="lg:col-span-4 space-y-8">
              <div className="p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm">
                 <h4 className="flex items-center gap-2 text-[10px] font-black uppercase mb-8 text-zinc-400 tracking-widest leading-none">
                    <Zap className="w-4 h-4 text-amber-500" />
                    New Job Definition
                 </h4>
                 <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Burst Time</label>
                          <input 
                            type="number" value={newBurst} onChange={e => setNewBurst(Number(e.target.value))}
                            className="w-full bg-white dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-black focus:border-blue-500 outline-none transition-all"
                          />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">I/O Delay</label>
                          <input 
                            type="number" value={newIo} onChange={e => setNewIo(Number(e.target.value))}
                            className="w-full bg-white dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 rounded-2xl px-5 py-3 text-sm font-black focus:border-blue-500 outline-none transition-all"
                          />
                       </div>
                    </div>
                    <button 
                      onClick={addJob}
                      disabled={jobs.length >= 7}
                      className="w-full py-5 rounded-3xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl active:scale-95 disabled:opacity-30"
                    >
                       Register Job ({jobs.length}/7)
                    </button>
                 </div>
              </div>

              {/* Resource Summary */}
              <div className="p-8 rounded-[40px] bg-indigo-600 text-white shadow-2xl relative overflow-hidden group">
                 <Activity className="absolute bottom-[-30px] right-[-30px] w-48 h-48 opacity-10 rotate-12 group-hover:rotate-45 transition-all duration-1000" />
                 <div className="relative z-10">
                    <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Throughput Efficiency</div>
                    <div className="text-4xl font-black mb-8 italic">
                       {jobs.filter(j => j.status === "completed").length} / {jobs.length} Done
                    </div>
                    <div className="space-y-4">
                       <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="opacity-60 uppercase">Active Mode</span>
                          <span className="bg-white/20 px-3 py-1 rounded-full uppercase italic">{mode}</span>
                       </div>
                       <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            animate={{ width: `${(jobs.filter(j => j.status === "completed").length / jobs.length) * 100}%` }}
                            className="h-full bg-white shadow-[0_0_10px_white]"
                          />
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           {/* Visualization Area */}
           <div className="lg:col-span-8 space-y-12">
              
              {/* Processors Rendering */}
              <div className="flex flex-wrap gap-8 justify-center">
                 <CPUBox 
                   id={1} 
                   activeJob={jobs.find((j, i) => j.status === "running" && (mode !== "MultiProcessing" || i === jobs.findIndex(x => x.status === "running")))} 
                 />
                 {mode === "MultiProcessing" && (
                   <CPUBox 
                     id={2} 
                     activeJob={jobs.filter(j => j.status === "running")[1]} 
                   />
                 )}
              </div>

              {/* Job Pool with break-keep text */}
              <div className="space-y-6">
                 <h4 className="text-[10px] font-black uppercase text-zinc-400 flex items-center gap-3 tracking-[0.2em]">
                    <HardDrive className="w-4 h-4 text-blue-500" />
                    Resident Job Pool (Memory)
                 </h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {jobs.map(j => (
                       <div key={j.id} className={`p-5 rounded-[28px] border-2 transition-all relative ${j.status === "running" ? "border-blue-500 bg-blue-50/10 shadow-2xl scale-105 z-10" : j.status === "completed" ? "border-zinc-100 opacity-40 bg-zinc-50" : "border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"}`}>
                          <div className="flex items-center justify-between mb-4">
                             <div className={`w-10 h-10 rounded-2xl ${j.color} flex items-center justify-center text-white text-xs font-black shadow-lg`}>J{j.id}</div>
                             <div className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase ${j.status === "running" ? "bg-blue-600 text-white animate-pulse" : j.status === "waiting" ? "bg-amber-500 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"}`}>
                                {j.status}
                             </div>
                          </div>
                          
                          <div className="space-y-3">
                             <div className="flex justify-between text-[10px] font-bold">
                                <span className="text-zinc-400">Burst Progress</span>
                                <span className="dark:text-white tabular-nums">{j.remainingTime}s / {j.burstTime}s</span>
                             </div>
                             <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div 
                                  animate={{ width: `${(j.remainingTime / j.burstTime) * 100}%` }}
                                  className={`h-full ${j.color}`}
                                />
                             </div>
                             {j.status === "waiting" && (
                               <div className="flex items-center gap-2 text-amber-500 animate-bounce mt-2">
                                  <Clock className="w-3 h-3" />
                                  <span className="text-[9px] font-black uppercase">I/O Wait: {j.currentIoWait}s</span>
                               </div>
                             )}
                          </div>
                          
                          <button onClick={() => setJobs(jobs.filter(x => x.id !== j.id))} className="absolute top-2 right-2 text-zinc-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-4 h-4" /></button>
                       </div>
                    ))}
                    {jobs.length === 0 && <div className="col-span-full py-16 text-center text-xs font-black text-zinc-300 uppercase italic tracking-widest break-keep">No jobs loaded in Memory.</div>}
                 </div>
              </div>

              {/* Mode Description with break-keep */}
              <div className="p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-6 relative overflow-hidden group">
                 <div className="p-4 rounded-[20px] bg-white dark:bg-zinc-800 shadow-xl z-10 transition-transform group-hover:scale-110">
                    <Info className="w-6 h-6 text-blue-500" />
                 </div>
                 <div className="space-y-2 z-10">
                    <h4 className="text-sm font-black dark:text-white uppercase tracking-[0.1em]">{mode} 시스템의 동작 원리</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
                       {mode === "Batch" && "한 번에 오직 하나의 작업만 처리합니다. 작업이 I/O를 위해 멈춰도 CPU는 아무것도 하지 않고 기다리기 때문에 효율이 매우 낮습니다."}
                       {mode === "Multiprogramming" && "여러 작업을 메모리에 올리고, 하나가 I/O를 기다릴 때 다른 작업으로 CPU를 넘깁니다. 유휴 시간을 줄여 효율을 높입니다."}
                       {mode === "TimeSharing" && "모든 작업에게 공평한 시간 조각(Quantum)을 할당하여 돌아가며 처리합니다. 여러 명이 동시에 컴퓨터를 쓰는 느낌을 줍니다."}
                       {mode === "MultiProcessing" && "하드웨어적으로 CPU를 여러 개 두어 실제 병렬 처리를 수행합니다. 연산 능력이 CPU 개수만큼 배가됩니다."}
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function CPUBox({ id, activeJob }: { id: number, activeJob?: Job }) {
  return (
    <div className="flex flex-col items-center gap-4">
       <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest italic">CPU Node {id}</div>
       <div className={`relative w-48 h-48 rounded-[48px] border-8 flex flex-col items-center justify-center transition-all duration-500 ${activeJob ? "border-blue-600 bg-blue-600/5 shadow-2xl scale-105" : "border-zinc-100 dark:border-zinc-800 bg-zinc-50/30"}`}>
          <Cpu className={`w-12 h-12 mb-4 ${activeJob ? "text-blue-600" : "text-zinc-200"}`} />
          <AnimatePresence mode="wait">
             {activeJob ? (
               <motion.div 
                 key={activeJob.id}
                 initial={{ opacity: 0, scale: 0.8 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.8 }}
                 className="flex flex-col items-center"
               >
                  <div className={`px-4 py-2 rounded-2xl ${activeJob.color} text-white text-xs font-black shadow-lg mb-1`}>JOB {activeJob.id}</div>
                  <span className="text-[10px] font-black text-blue-500 uppercase italic">Active</span>
               </motion.div>
             ) : (
               <div className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Idle</div>
             )}
          </AnimatePresence>
          {activeJob && (
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="absolute inset-4 border-2 border-dashed border-blue-500/20 rounded-full"
            />
          )}
       </div>
    </div>
  );
}
