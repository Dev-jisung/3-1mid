"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Cpu, Database, ArrowRight, ArrowDown, 
  Play, Pause, RotateCcw, Monitor, Terminal,
  ChevronLeft, ChevronRight, Info
} from "lucide-react";

/**
 * Cpu Register & Instruction Cycle Visualizer (RegisterVisualizer v2)
 * - 주요 레지스터 시각화 (PC, IR, AC, MAR, MBR)
 * - 명령어 처리 과정 (Fetch -> Decode -> Execute) 애니메이션
 * - 상세 제어 UI (Step-by-Step, Speed, Auto-play)
 */

interface Register {
  name: string;
  fullName: string;
  value: string;
  description: string;
}

const INITIAL_REGISTERS: Record<string, Register> = {
  PC: { name: "PC", fullName: "Program Counter", value: "0x100", description: "다음 실행할 명령어의 주소 저장" },
  IR: { name: "IR", fullName: "Instruction Register", value: "----", description: "현재 실행 중인 명령어 저장" },
  AC: { name: "AC", fullName: "Accumulator", value: "0", description: "연산 결과나 중간 데이터 저장" },
  MAR: { name: "MAR", fullName: "Memory Address Register", value: "----", description: "읽기/쓰기할 메모리의 주소 저장" },
  MBR: { name: "MBR", fullName: "Memory Buffer Register", value: "----", description: "메모리에서 읽어온 데이터나 쓸 데이터 저장" }
};

const MEMORY = {
  "0x100": "LOAD 0x200",
  "0x101": "ADD 0x201",
  "0x102": "STORE 0x202",
  "0x200": "10",
  "0x201": "20",
  "0x202": "0"
};

const STEPS = [
  { step: "Fetch", subStep: "PC -> MAR", desc: "PC의 주소를 MAR로 보냅니다.", action: (reg: any) => ({ ...reg, MAR: { ...reg.MAR, value: reg.PC.value } }) },
  { step: "Fetch", subStep: "Memory[MAR] -> MBR", desc: "메모리의 주소에서 명령어를 가져와 MBR에 저장합니다.", action: (reg: any) => ({ ...reg, MBR: { ...reg.MBR, value: (MEMORY as any)[reg.MAR.value] || "????" } }) },
  { step: "Fetch", subStep: "MBR -> IR", desc: "가져온 명령어를 IR에 등록합니다.", action: (reg: any) => ({ ...reg, IR: { ...reg.IR, value: reg.MBR.value } }) },
  { step: "Fetch", subStep: "PC++", desc: "다음 명령어를 가리키도록 PC를 증가시킵니다.", action: (reg: any) => ({ ...reg, PC: { ...reg.PC, value: "0x" + (parseInt(reg.PC.value, 16) + 1).toString(16).toUpperCase() } }) },
  { step: "Decode", subStep: "Decode IR", desc: "IR에 저장된 명령어를 해석합니다. (LOAD 0x200)", action: (reg: any) => reg },
  { step: "Execute", subStep: "MAR <- 0x200", desc: "데이터가 있는 주소를 MAR에 넣습니다.", action: (reg: any) => ({ ...reg, MAR: { ...reg.MAR, value: "0x200" } }) },
  { step: "Execute", subStep: "Memory[MAR] -> MBR", desc: "데이터를 메모리에서 읽어옵니다.", action: (reg: any) => ({ ...reg, MBR: { ...reg.MBR, value: "10" } }) },
  { step: "Execute", subStep: "MBR -> AC", desc: "데이터를 누산기(AC)에 로드합니다.", action: (reg: any) => ({ ...reg, AC: { ...reg.AC, value: "10" } }) }
];

export default function RegisterVisualizer() {
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  // 현재 스테이트를 인덱스에 따라 계산 (Time-travel 지원을 위해)
  const calculateState = useCallback((index: number) => {
    let state = JSON.parse(JSON.stringify(INITIAL_REGISTERS));
    for (let i = 0; i <= index; i++) {
      state = STEPS[i].action(state);
    }
    return state;
  }, []);

  const registers = calculateState(currentStepIndex);

  const reset = () => {
    setCurrentStepIndex(-1);
    setIsPlaying(false);
  };

  const handleNext = () => {
    setIsPlaying(false);
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentStepIndex >= 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= STEPS.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-12">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-[10px] font-black uppercase tracking-widest mb-3">
            CPU Core Logic
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-3 break-keep">
            <Cpu className="w-8 h-8 text-orange-500" />
            레지스터 & 명령어 사이클
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">명령어 인출(Fetch), 해석(Decode), 실행(Execute) 과정을 레지스터 수준에서 정밀하게 추적합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <div className="flex items-center gap-1">
              <button onClick={reset} className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 transition-all"><RotateCcw className="w-4 h-4" /></button>
              <button 
                onClick={handlePrev}
                disabled={currentStepIndex < 0}
                className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 disabled:opacity-20 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-orange-600 text-white"}`}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
              <button 
                onClick={handleNext}
                disabled={currentStepIndex >= STEPS.length - 1}
                className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 disabled:opacity-20 transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
           <div className="flex flex-col gap-1 min-w-[100px]">
              <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
                 <span>Speed</span>
                 <span>{speed}x</span>
              </div>
              <input 
                type="range" min="0.1" max="1.5" step="0.1" 
                value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
              />
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
           <div className="px-4 text-[11px] font-black text-zinc-400 uppercase tracking-tighter">
              Step {currentStepIndex + 1} / {STEPS.length}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Memory View Area */}
        <div className="lg:col-span-3 space-y-6">
           <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Database className="w-4 h-4" /> Main Memory
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-900 rounded-[32px] p-4 border border-zinc-100 dark:border-zinc-800 space-y-1">
              {Object.entries(MEMORY).map(([addr, val]) => (
                <motion.div 
                  key={addr}
                  animate={{ 
                    scale: registers.MAR.value === addr ? 1.05 : 1,
                    backgroundColor: registers.MAR.value === addr ? "rgba(249, 115, 22, 0.1)" : "transparent"
                  }}
                  className={`p-3 rounded-2xl flex items-center justify-between border-2 transition-all ${
                    registers.MAR.value === addr ? "border-orange-500 shadow-lg z-10" : "border-transparent"
                  }`}
                >
                  <span className="text-[10px] font-mono font-black text-zinc-400">{addr}</span>
                  <span className={`text-xs font-black ${registers.MAR.value === addr ? "text-orange-600 dark:text-orange-400" : "text-zinc-600 dark:text-zinc-300"}`}>{val}</span>
                </motion.div>
              ))}
           </div>
        </div>

        {/* Registers Center Area */}
        <div className="lg:col-span-9 space-y-8">
           <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Monitor className="w-4 h-4" /> CPU Internal State
           </div>

           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {(Object.entries(registers) as [string, Register][]).map(([key, reg]) => (
                <motion.div
                  key={key}
                  className={`p-5 rounded-[28px] border-2 transition-all duration-300 ${
                    currentStepIndex >= 0 && STEPS[currentStepIndex].subStep.includes(key)
                    ? "border-orange-500 bg-orange-50/50 dark:bg-orange-900/10 shadow-2xl scale-105"
                    : "border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                  }`}
                >
                   <div className="text-[10px] font-black text-zinc-400 uppercase mb-2">{key}</div>
                   <div className="text-xl font-mono font-black text-zinc-900 dark:text-white mb-1 tabular-nums break-all">
                      {reg.value || "----"}
                   </div>
                   <div className="text-[9px] font-bold text-zinc-400 leading-none uppercase">
                      {reg.fullName}
                   </div>
                </motion.div>
              ))}
           </div>

           {/* Visualization Logic Board */}
           <div className="relative p-10 rounded-[48px] bg-zinc-900 text-white overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 opacity-5 blur-[100px]" />
              
              <div className="flex items-center justify-around relative mb-12">
                 {[
                   { id: "Fetch", color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-500/30" },
                   { id: "Decode", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-500/30" },
                   { id: "Execute", color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-500/30" }
                 ].map((stage, i) => (
                   <React.Fragment key={stage.id}>
                     <div className={`p-6 rounded-[32px] border-2 transition-all duration-500 ${currentStepIndex >= 0 && STEPS[currentStepIndex].step === stage.id ? `${stage.border.replace('/30', '')} ${stage.bg} scale-110 shadow-2xl` : "border-zinc-800 opacity-30"}`}>
                        <div className={`text-xs font-black uppercase tracking-widest ${stage.id === (currentStepIndex >= 0 ? STEPS[currentStepIndex].step : "") ? stage.color : "text-zinc-500"}`}>
                           {stage.id}
                        </div>
                     </div>
                     {i < 2 && <ArrowRight className="text-zinc-800 w-8 h-8" />}
                   </React.Fragment>
                 ))}
              </div>

              {/* Terminal Log */}
              <div className="p-6 rounded-3xl bg-black border border-zinc-800 font-mono space-y-2">
                 <div className="flex items-center gap-2 mb-2">
                   <div className="w-2 h-2 rounded-full bg-rose-500" />
                   <div className="w-2 h-2 rounded-full bg-amber-500" />
                   <div className="w-2 h-2 rounded-full bg-emerald-500" />
                   <span className="text-[10px] font-black text-zinc-600 uppercase ml-2 tracking-widest underline decoration-zinc-800">Console Log</span>
                 </div>
                 <AnimatePresence mode="wait">
                   <motion.div
                     key={currentStepIndex}
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     className="text-sm font-medium text-emerald-400 leading-relaxed break-keep"
                   >
                     {currentStepIndex >= 0 ? (
                       <div className="flex items-start gap-3">
                          <span className="text-zinc-700 select-none">[{currentStepIndex + 1}]</span>
                          <span>{STEPS[currentStepIndex].desc}</span>
                       </div>
                     ) : "> System ready. Press Play to start Instruction Cycle."}
                   </motion.div>
                 </AnimatePresence>
              </div>
           </div>

           {/* Explainer Box */}
           <div className="p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-6">
              <div className="p-4 rounded-3xl bg-white dark:bg-zinc-800 shadow-xl">
                 <Info className="w-6 h-6 text-orange-500" />
              </div>
              <div className="space-y-2">
                 <h4 className="text-sm font-black dark:text-white uppercase tracking-tight">명령어 처리 사이클의 이해</h4>
                 <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
                    CPU는 사람이 내린 명령어를 직접 알아들을 수 없습니다. 메모리에서 <b>가져오고(Fetch)</b>, 전용 회로로 **해석(Decode)**한 뒤, 연산 장치(ALU)나 레지스터를 통해 **실행(Execute)**하는 반복 과정을 거칩니다. 이 과정이 초당 수억 번 반복되어 현재 보고 계신 화면이 렌더링됩니다.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
