"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Database, Cpu, HardDrive, Inbox, 
  ArrowRight, Zap,
  Play, Pause, RotateCcw
} from "lucide-react";

/**
 * OS 시뮬레이션 시각화 (HistoryArchitecture v2)
 * - Online, Offline, Spooling 모드 시뮬레이션
 * - 각 모드별 단계 설명 및 시간 효율성 시각화
 */

type SystemMode = "Online" | "Offline" | "Spooling";

interface Step {
  name: string;
  color: string;
}

const STEPS: Step[] = [
  { name: "Job Loading", color: "amber" },
  { name: "Transfer", color: "blue" },
  { name: "Execution", color: "emerald" },
  { name: "Outputting", color: "rose" }
];

const MODE_STEP_DESCS: Record<SystemMode, string[]> = {
  Online: [
    "카드 리더기가 데이터를 읽어 메모리에 직접 로드합니다. (CPU 대기 발생)",
    "입력 유닛에서 CPU로 직접 데이터가 전송됩니다. 매우 느린 I/O 속도에 맞춰 CPU가 기다려야 합니다.",
    "CPU가 데이터를 처리합니다. I/O 장치와의 속도 차이로 인해 CPU 효율이 매우 낮습니다.",
    "결과를 직접 프린터로 전송합니다. 프린터가 출력하는 동안 CPU는 아무것도 할 수 없습니다."
  ],
  Offline: [
    "느린 카드 리더기 대신 데이터를 자기 테이프(Tape)에 미리 기록합니다.",
    "미리 기록된 테이프를 CPU에 연결합니다. 카드 리더기보다 훨씬 빠른 속도로 읽을 수 있습니다.",
    "테이프에서 고속으로 읽어와 처리하므로 CPU 효율이 Online보다 크게 개선됩니다.",
    "결과를 다시 출력용 테이프에 기록합니다. 이후 별도의 장치에서 프린터로 출력합니다."
  ],
  Spooling: [
    "디스크(Disk)를 버퍼로 사용하여 여러 작업을 동시에 로드할 수 있습니다.",
    "입출력과 계산을 병행할 수 있도록 디스크에서 고속으로 데이터를 전송합니다.",
    "I/O 작업이 진행되는 동안에도 다른 작업의 계산을 수행할 수 있어 CPU 효율이 극대화됩니다.",
    "결과를 디스크에 스풀링하여 출력 장치의 상태와 관계없이 빠르게 다음 작업을 진행합니다."
  ]
};

const STEP_REAL_TIMES: Record<SystemMode, number[]> = {
  Online: [5.0, 1.0, 2.0, 5.0],
  Offline: [0.5, 0.5, 2.0, 0.5],
  Spooling: [0.2, 0.2, 2.0, 0.2]
};

export default function HistoryArchitecture() {
  const [mode, setMode] = useState<SystemMode>("Online");
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [jobIndex, setJobIndex] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const totalJobs = 4;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      const stepTime = (STEP_REAL_TIMES[mode][activeStep] * 1000) / speed; // 실제 시간(ms) / 배속
      timer = setTimeout(() => {
        if (activeStep < 3) {
          setActiveStep(prev => prev + 1);
          setTotalTime(prev => prev + STEP_REAL_TIMES[mode][activeStep]);
        } else {
          if (jobIndex < totalJobs - 1) {
            setJobIndex(prev => prev + 1);
            setActiveStep(0);
            setTotalTime(prev => prev + STEP_REAL_TIMES[mode][3]);
          } else {
            setIsPlaying(false);
            setTotalTime(prev => prev + STEP_REAL_TIMES[mode][3]);
          }
        }
      }, stepTime);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, activeStep, jobIndex, mode, speed]);

  const reset = () => {
    setIsPlaying(false);
    setActiveStep(0);
    setJobIndex(0);
    setTotalTime(0);
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto bg-zinc-50 dark:bg-zinc-950 rounded-[48px] p-8 lg:p-12 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter italic uppercase mb-2">
            System <span className="text-indigo-500">Architecture</span>
          </h2>
          <p className="text-zinc-500 font-medium">Evolution of Input/Output Processing & CPU Efficiency</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-zinc-900 p-2 rounded-[24px] border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex flex-col gap-1 px-4 min-w-[100px]">
            <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
              <span>Speed</span>
              <span>{speed.toFixed(1)}x</span>
            </div>
            <input 
              type="range" min="0.5" max="1.5" step="0.1" 
              value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
          <div className="h-8 w-px bg-zinc-100 dark:bg-zinc-800 mx-1 hidden md:block" />
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black uppercase text-xs transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-indigo-600 text-white shadow-[0_10px_20px_rgba(79,70,229,0.3)] hover:scale-105"}`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? "Pause" : "Start Simulation"}
          </button>
          <button 
            onClick={reset}
            className="p-3 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <RotateCcw className="w-5 h-5 text-zinc-400" />
          </button>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {(["Online", "Offline", "Spooling"] as SystemMode[]).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); reset(); }}
            className={`relative p-6 rounded-[32px] border-2 text-left transition-all duration-500 overflow-hidden group ${mode === m ? "border-indigo-500 bg-indigo-500/5 shadow-xl" : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"}`}
          >
            <div className="relative z-10">
              <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${mode === m ? "text-indigo-500" : "text-zinc-400"}`}>Architecture</div>
              <div className="text-2xl font-black italic">{m} Processing</div>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-zinc-400">
                <span className={m === "Online" ? "text-rose-500" : m === "Offline" ? "text-amber-500" : "text-emerald-500"}>
                   {m === "Online" ? "Direct I/O" : m === "Offline" ? "Intermediate Tape" : "Concurrent Spooling"}
                </span>
              </div>
            </div>
            {mode === m && (
              <motion.div layoutId="activeBG" className="absolute inset-0 bg-indigo-500/5" />
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        {/* Progress Sidebar */}
        <div className="xl:col-span-3 space-y-6">
           <div className="p-8 rounded-[40px] bg-zinc-900 text-white relative overflow-hidden">
              <div className="relative z-10">
                 <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Efficiency Analysis</div>
                 <div className="text-4xl font-black mb-1 italic text-indigo-400">t = {totalTime.toFixed(1)}s</div>
                 <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8 italic">Accumulated Time</div>
                 
                 <div className="space-y-4">
                    <div className="flex justify-between text-[10px] font-black uppercase">
                       <span>Job Processing</span>
                       <span>{jobIndex + 1} / {totalJobs}</span>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                       <motion.div 
                         animate={{ width: `${((jobIndex * 4 + activeStep + 1) / (totalJobs * 4)) * 100}%` }}
                         className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                       />
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-6 rounded-[32px] border-2 border-zinc-100 dark:border-zinc-800 flex flex-col items-center gap-3">
              <div className="text-[10px] font-black uppercase text-zinc-400">Current Step Cost</div>
              <div className="text-2xl font-black flex items-baseline gap-1">
                 {STEP_REAL_TIMES[mode][activeStep]}
                 <span className="text-[10px] text-zinc-400 uppercase">seconds</span>
              </div>
           </div>
        </div>

        {/* Main Diagram Area */}
        <div className="xl:col-span-9 space-y-12">
           <div className="relative flex flex-col md:flex-row items-center justify-between w-full max-w-4xl gap-8 mx-auto py-10">
              {/* 1. Source (Card Reader) */}
              <ModuleBox 
                icon={<Inbox className="w-8 h-8" />} 
                label="Input Unit" 
                sub="Card Reader"
                active={activeStep === 0}
                color="amber"
                mode={mode}
              />

              <Arrow icon={<ArrowRight className="w-6 h-6" />} active={activeStep === 1} color="blue" />

              {/* 2. Intermediate */}
              <ModuleBox 
                icon={mode === "Online" ? <Zap className="w-8 h-8" /> : <Database className="w-8 h-8" />} 
                label={mode === "Online" ? "Direct Connection" : mode === "Offline" ? "Tape Storage" : "Disk Spool"} 
                sub={mode === "Online" ? "Bottlenecked" : "Intermediate"}
                active={activeStep === 1}
                color="blue"
                mode={mode}
              />

              <Arrow icon={<ArrowRight className="w-6 h-6" />} active={activeStep === 2} color="emerald" />

              {/* 3. Main System (CPU) */}
              <div className="flex flex-col items-center gap-4">
                 <div className="text-[10px] font-black uppercase text-zinc-400">Processing Node</div>
                 <div className={`relative w-40 h-40 rounded-[40px] border-4 flex flex-col items-center justify-center transition-all duration-500 ${activeStep === 2 ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)] scale-110" : "border-zinc-100 dark:border-zinc-800"}`}>
                    <Cpu className={`w-10 h-10 ${activeStep === 2 ? "text-emerald-500" : "text-zinc-200 dark:text-zinc-800"}`} />
                    {activeStep === 2 && (
                       <motion.div 
                         initial={{ rotate: 0 }}
                         animate={{ rotate: 360 }}
                         transition={{ repeat: Infinity, duration: 2 }}
                         className="absolute inset-4 border-2 border-dashed border-emerald-500/20 rounded-full"
                       />
                    )}
                 </div>
              </div>

              <Arrow icon={<ArrowRight className="w-6 h-6" />} active={activeStep === 3} color="rose" />

              {/* 4. Output (Printer) */}
              <ModuleBox 
                icon={<HardDrive className="w-8 h-8" />} 
                label="Output Unit" 
                sub="Printer / Tape"
                active={activeStep === 3}
                color="rose"
                mode={mode}
              />
           </div>

           {/* Explain Card */}
           <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-${activeStep}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="p-10 rounded-[48px] border-4 border-zinc-900 bg-zinc-900 text-white shadow-2xl relative overflow-hidden"
              >
                 <div className="flex items-center gap-6 mb-4">
                    <span className="w-12 h-12 rounded-3xl bg-indigo-600 flex items-center justify-center text-lg font-black italic">
                       {activeStep + 1}
                    </span>
                    <div>
                       <h4 className="text-xl font-black italic uppercase tracking-tighter">{STEPS[activeStep].name} <span className="text-indigo-400">· {mode} Mode</span></h4>
                    </div>
                 </div>
                 <p className="text-lg text-white/80 leading-relaxed font-bold break-keep">
                    {MODE_STEP_DESCS[mode][activeStep]}
                 </p>
                 <div className="absolute top-0 right-0 p-8 opacity-20">
                    <Zap className="w-24 h-24 text-indigo-500" />
                 </div>
              </motion.div>
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ModuleBox({ icon, label, sub, active, color, mode }: { icon: React.ReactElement, label: string, sub: string, active: boolean, color: string, mode: string }) {
  const colors: Record<string, string> = {
    amber: "border-amber-500 bg-amber-500/10 text-amber-500",
    blue: "border-blue-500 bg-blue-500/10 text-blue-500",
    emerald: "border-emerald-500 bg-emerald-500/10 text-emerald-500",
    rose: "border-rose-500 bg-rose-500/10 text-rose-500"
  };

  return (
    <div className="flex flex-col items-center gap-4">
       <div className="text-[10px] font-black uppercase text-zinc-400">{label}</div>
       <div className={`w-32 h-32 rounded-[32px] border-4 flex flex-col items-center justify-center transition-all duration-700 relative ${active ? colors[color] + " shadow-2xl scale-110" : "border-zinc-100 dark:border-zinc-800"}`}>
          {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-8 h-8 ${active ? "" : "text-zinc-200 dark:text-zinc-800"}` })}
          <span className="text-[9px] font-black mt-2 uppercase opacity-50 tracking-tighter">{sub}</span>
          {active && mode === "Online" && color !== "emerald" && (
            <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity }} className="absolute -bottom-4 bg-rose-500 text-white text-[8px] px-2 py-0.5 rounded font-black">WAITING...</motion.div>
          )}
       </div>
    </div>
  );
}

function Arrow({ icon, active, color }: { icon: React.ReactElement, active: boolean, color: string }) {
  const colors: Record<string, string> = {
    blue: "text-blue-500",
    emerald: "text-emerald-500",
    rose: "text-rose-500"
  };
  return (
    <div className={`transition-all duration-500 ${active ? colors[color] + " scale-125" : "text-zinc-200 dark:text-zinc-900"}`}>
       {icon}
    </div>
  );
}
