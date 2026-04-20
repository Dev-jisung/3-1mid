"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Cpu, Database, ArrowRight, ArrowDownUp, 
  Save, Download, Zap, Clock, Terminal,
  Plus, ChevronLeft, ChevronRight, Play, Pause, RotateCcw,
  RefreshCw, Info
} from "lucide-react";

/**
 * 컨텍스트 스위칭 애니메이션 (ContextSwitchAnimation v3)
 * - 정밀한 CPU 작업 단계 (Saving -> Switching -> Loading) 시각화
 * - 다중 프로세스(최대 7개) 지원 및 타임 트래블(Prev/Next) 기능
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

interface PCBData {
  pid: number;
  pc: string;
  regs: string;
  sp: string;
}

const INITIAL_PROCESSES: PCBData[] = [
  { pid: 1, pc: "0x400A", regs: "R:10", sp: "0xFF1" },
  { pid: 2, pc: "0x805B", regs: "R:44", sp: "0xFF2" },
  { pid: 3, pc: "0xC12C", regs: "R:99", sp: "0xFF3" },
];

const SWITCH_STEPS = [
  { action: "Running", desc: "프로세스가 CPU를 점유하여 정상 실행 중입니다.", type: "exec" },
  { action: "Interrupt", desc: "타이머 인터럽트가 발생하여 정지 신호를 보냅니다.", type: "event" },
  { action: "Save Regs", desc: "현재 CPU 레지스터 값을 임시 버퍼로 복사합니다.", type: "save" },
  { action: "Update PCB", desc: "커널 메모리의 PCB 영역에 현재 문맥(Contxt)을 저장합니다.", type: "save" },
  { action: "Schedule", desc: "스케줄러가 다음에 실행할 프로세스를 선택합니다.", type: "kernel" },
  { action: "Load PCB", desc: "새로운 프로세스의 PCB에서 문맥 정보를 가져옵니다.", type: "load" },
  { action: "Restore Regs", desc: "가져온 정보를 CPU 하드웨어 레지스터에 복구합니다.", type: "load" },
  { action: "Switch Done", desc: "문맥 교환이 완료되어 제어권이 이양되었습니다.", type: "exec" }
];

export default function ContextSwitchAnimation() {
  const [processes, setProcesses] = useState<PCBData[]>(INITIAL_PROCESSES);
  const [activeStep, setActiveStep] = useState(0); // 0 to SWITCH_STEPS.length - 1
  const [p1Idx, setP1Idx] = useState(0);
  const [p2Idx, setP2Idx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const addProcess = () => {
    if (processes.length < 7) {
      const pid = processes.length + 1;
      setProcesses([...processes, {
        pid,
        pc: `0x${Math.floor(Math.random() * 9000 + 1000).toString(16).toUpperCase()}`,
        regs: `R:${Math.floor(Math.random() * 100)}`,
        sp: `0xFF${pid}`
      }]);
    }
  };

  const handleNext = useCallback(() => {
    setActiveStep((prev) => {
      if (prev >= SWITCH_STEPS.length - 1) {
        // Cycle to next pair
        const newP1 = p2Idx;
        const newP2 = (p2Idx + 1) % processes.length;
        setP1Idx(newP1);
        setP2Idx(newP2);
        return 0;
      }
      return prev + 1;
    });
  }, [p2Idx, processes.length]);

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveStep((prev) => {
      if (prev <= 0) return 0;
      return prev - 1;
    });
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(handleNext, 1800 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed, handleNext]);

  const reset = () => {
    setIsPlaying(false);
    setActiveStep(0);
    setP1Idx(0);
    setP2Idx(1);
  };

  const currentP1 = processes[p1Idx];
  const currentP2 = processes[p2Idx];
  const stepInfo = SWITCH_STEPS[activeStep];

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Kernel Operations
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <RefreshCw className="w-8 h-8 text-indigo-500" />
            컨텍스트 스위칭 정밀 시뮬레이션
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">CPU의 레지스터 상태가 PCB와 어떻게 교환되는지 단계별로 추적합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <button onClick={addProcess} disabled={processes.length >= 7} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter bg-zinc-900 text-white disabled:opacity-20 transition-all flex items-center gap-2">
             <Plus className="w-3 h-3" /> Add Proc ({processes.length}/7)
           </button>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={handlePrev} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronLeft className="w-5 h-5" /></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-indigo-600 text-white"}`}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
              <button onClick={() => { setIsPlaying(false); handleNext(); }} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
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
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
           </div>
           <div className="px-4 text-[11px] font-black text-zinc-400 tabular-nums">
              Step {activeStep + 1} / {SWITCH_STEPS.length}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12 items-center">
        
        {/* CPU AREA */}
        <div className="flex flex-col items-center gap-6">
           <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest italic">Physical CPU Node</div>
           <div className="relative w-full aspect-square max-w-[320px] rounded-[56px] border-[12px] border-zinc-900 bg-zinc-900 p-10 flex flex-col justify-center shadow-2xl">
              <div className={`absolute top-6 right-6 ${activeStep === 0 || activeStep === 7 ? "animate-pulse" : ""}`}>
                 <div className={`w-4 h-4 rounded-full ${activeStep === 0 || activeStep === 7 ? "bg-emerald-500 shadow-[0_0_20px_#10b981]" : "bg-zinc-700"}`} />
              </div>
              
              <Cpu className="w-12 h-12 text-white/10 absolute top-10 left-10" />
              
              <AnimatePresence mode="wait">
                 <motion.div 
                   key={activeStep < 4 ? p1Idx : p2Idx}
                   initial={{ opacity: 0, scale: 0.9 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="space-y-5"
                 >
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-black text-white/30 uppercase w-12">REGS</span>
                       <span className={`text-sm font-black italic tabular-nums ${activeStep >= 2 && activeStep <= 6 ? "text-zinc-600" : "text-emerald-400"}`}>
                          {activeStep <= 2 ? currentP1.regs : activeStep >= 6 ? currentP2.regs : "----"}
                       </span>
                    </div>
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-black text-white/30 uppercase w-12">PC</span>
                       <span className={`text-sm font-black italic tabular-nums ${activeStep >= 2 && activeStep <= 6 ? "text-zinc-600" : "text-blue-400"}`}>
                          {activeStep <= 2 ? currentP1.pc : activeStep >= 6 ? currentP2.pc : "----"}
                       </span>
                    </div>
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-black text-white/30 uppercase w-12">SP</span>
                       <span className={`text-sm font-black italic tabular-nums ${activeStep >= 2 && activeStep <= 6 ? "text-zinc-600" : "text-amber-400"}`}>
                          {activeStep <= 2 ? currentP1.sp : activeStep >= 6 ? currentP2.sp : "----"}
                       </span>
                    </div>
                 </motion.div>
              </AnimatePresence>
              
              <div className="mt-10 pt-8 border-t border-white/10 text-center">
                 <div className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1 italic">Now Processing</div>
                 <div className="text-3xl font-black text-white italic">
                   {activeStep < 4 ? `P${currentP1.pid}` : activeStep >= 7 ? `P${currentP2.pid}` : "KERNEL"}
                 </div>
              </div>
           </div>
        </div>

        {/* SWAP BRIDGE / LOG */}
        <div className="flex flex-col items-center justify-center gap-10">
           <div className="relative w-full h-24 flex items-center justify-center">
              <AnimatePresence mode="wait">
                 <motion.div
                   key={activeStep}
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.8 }}
                   className={`flex flex-col items-center gap-3`}
                 >
                    <div className={`p-5 rounded-full ring-8 shadow-2xl ${
                       stepInfo.type === "save" ? "bg-rose-500/10 text-rose-500 ring-rose-500/10" :
                       stepInfo.type === "load" ? "bg-blue-500/10 text-blue-500 ring-blue-500/10" :
                       stepInfo.type === "kernel" ? "bg-indigo-500/10 text-indigo-500 ring-indigo-500/10" :
                       "bg-emerald-500/10 text-emerald-500 ring-emerald-500/10"
                    }`}>
                       {stepInfo.type === "save" ? <Save className="w-8 h-8" /> :
                        stepInfo.type === "load" ? <Download className="w-8 h-8" /> :
                        <Zap className="w-8 h-8" />}
                    </div>
                    <span className={`text-[11px] font-black uppercase tracking-widest ${
                       stepInfo.type === "save" ? "text-rose-500" :
                       stepInfo.type === "load" ? "text-blue-500" :
                       stepInfo.type === "kernel" ? "text-indigo-500" :
                       "text-emerald-500"
                    }`}>
                       {stepInfo.action}
                    </span>
                 </motion.div>
              </AnimatePresence>
           </div>

           <div className="w-full p-8 rounded-[40px] bg-zinc-900 text-white border border-zinc-800 shadow-2xl relative">
              <div className="absolute top-4 left-6 flex items-center gap-2">
                 <Terminal className="w-3 h-3 text-emerald-500" />
                 <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Execution Log</span>
              </div>
              <p className="mt-4 text-sm font-medium leading-relaxed break-keep italic">
                 {stepInfo.desc}
              </p>
              <div className="mt-6 h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                 <motion.div 
                   animate={{ width: `${((activeStep + 1) / SWITCH_STEPS.length) * 100}%` }}
                   className="h-full bg-gradient-to-r from-blue-500 to-emerald-500" 
                 />
              </div>
           </div>
        </div>

        {/* RAM AREA (PCB Pool) */}
        <div className="flex flex-col items-center gap-6">
           <div className="text-[10px] font-black uppercase text-zinc-400 tracking-widest italic">Kernel Resource (RAM)</div>
           <div className="w-full bg-zinc-50 dark:bg-zinc-900 rounded-[48px] p-8 border border-zinc-200 dark:border-zinc-800 space-y-5 max-h-[500px] overflow-y-auto custom-scrollbar">
              {processes.map((p, idx) => (
                <motion.div 
                  key={p.pid} 
                  animate={{ 
                    scale: idx === p1Idx || idx === p2Idx ? 1 : 0.95,
                    opacity: idx === p1Idx || idx === p2Idx ? 1 : 0.5
                  }}
                  className={`p-6 rounded-[32px] border-4 transition-all duration-500 ${
                    activeStep < 4 && idx === p1Idx 
                    ? "border-rose-500 bg-rose-50/50 shadow-xl" 
                    : activeStep >= 4 && idx === p2Idx 
                    ? "border-blue-500 bg-blue-50/50 shadow-xl"
                    : "border-zinc-100 dark:border-zinc-800 bg-white"
                  }`}
                >
                   <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-black dark:text-zinc-400 uppercase">PCB_00{p.pid}</span>
                      <div className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase ${activeStep < 4 && idx === p1Idx ? "bg-rose-500 text-white" : activeStep >= 4 && idx === p2Idx ? "bg-blue-500 text-white" : "bg-zinc-100 text-zinc-400"}`}>
                        {activeStep < 4 && idx === p1Idx ? "SAVING" : activeStep >= 4 && idx === p2Idx ? "LOADING" : "IDLE"}
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-3 text-[9px] font-mono text-zinc-500">
                      <div className="bg-zinc-50 dark:bg-zinc-800 p-2 rounded-xl border border-zinc-100">
                         <span className="opacity-50 block mb-1">PC</span>
                         <span className="font-black">{(idx === p1Idx && activeStep >= 3) || (idx === p2Idx && activeStep <= 4) ? p.pc : "----"}</span>
                      </div>
                      <div className="bg-zinc-50 dark:bg-zinc-800 p-2 rounded-xl border border-zinc-100">
                         <span className="opacity-50 block mb-1">SP</span>
                         <span className="font-black">{(idx === p1Idx && activeStep >= 3) || (idx === p2Idx && activeStep <= 4) ? p.sp : "----"}</span>
                      </div>
                   </div>
                </motion.div>
              ))}
           </div>
        </div>
      </div>

      {/* Deep Explanation */}
      <div className="mt-16 p-10 rounded-[48px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-8 relative overflow-hidden group">
         <div className="p-5 rounded-[32px] bg-white dark:bg-zinc-800 shadow-2xl transition-transform group-hover:scale-110">
            <Info className="w-8 h-8 text-indigo-500" />
         </div>
         <div className="space-y-4">
            <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight">상태 정보 보존의 필연성</h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               CPU는 메모리보다 훨씬 빠르지만, **한 순간에 단 하나의 연산**만 처리할 수 있습니다. 1초에 수천 번 발생하는 문맥 교환 과정에서 이전 작업의 흔적(Registers, PC)을 PCB에 완벽히 기록하지 않으면, 다음에 돌아왔을 때 작업의 맥락을 잃어버리게 됩니다. 이 정교한 저장과 복구의 반복이 현대 멀티태스킹의 핵심입니다.
            </p>
         </div>
      </div>
    </div>
  );
}
