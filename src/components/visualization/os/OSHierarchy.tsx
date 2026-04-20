"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Monitor, Cpu, Layers, Terminal, 
  Settings, Database, Smartphone, Laptop,
  ChevronLeft, ChevronRight, Play, Pause, FastForward
} from "lucide-react";

/**
 * 운영체제 계층 구조 시각화 (OSHierarchy v2)
 * - Hardware -> Kernel -> Shell -> App/Utility 계층 시각화
 * - 각 계층 클릭/단계별 이동 지원
 * - 표준화된 컨트롤 UI (Step, Play, Speed)
 */

interface LayerInfo {
  id: string;
  name: string;
  items: string[];
  color: string;
  icon: React.ReactNode;
  desc: string;
  note: string;
}

const LAYERS: LayerInfo[] = [
  {
    id: "app",
    name: "Application / Utility",
    items: ["Web Browser", "Office", "Compiler", "Command Interpreter"],
    color: "bg-rose-500",
    icon: <Monitor className="w-5 h-5" />,
    desc: "사용자가 직접 사용하는 소프트웨어 또는 시스템 유틸리티입니다.",
    note: "애플리케이션은 운영체제가 제공하는 인터페이스를 통해 하드웨어 자원을 간접적으로 사용합니다."
  },
  {
    id: "shell",
    name: "Shell",
    items: ["Bash", "Zsh", "PowerShell", "GUI (Windows Explorer)"],
    color: "bg-amber-500",
    icon: <Terminal className="w-5 h-5" />,
    desc: "사용자의 명령을 해석하여 커널에 전달하는 인터페이스(CLI/GUI)입니다.",
    note: "쉘은 커널과 사용자 사이를 잇는 껍데기 역할을 하며, 명령어 해석기라고도 불립니다."
  },
  {
    id: "kernel",
    name: "Kernel (OS Core)",
    items: ["Process Mgmt", "Memory Mgmt", "File System", "Device Drivers"],
    color: "bg-blue-600",
    icon: <Settings className="w-5 h-5" />,
    desc: "하드웨어를 직접 제어하고 자원을 관리하는 운영체제의 핵심입니다.",
    note: "커널은 하드웨어와 앱 사이의 모든 자원 흐름을 조율하며 시스템의 안정성을 책임집니다."
  },
  {
    id: "hardware",
    name: "Hardware",
    items: ["CPU", "RAM", "HDD/SSD", "I/O Devices"],
    color: "bg-zinc-800",
    icon: <Cpu className="w-5 h-5" />,
    desc: "물리적인 컴퓨팅 자원입니다.",
    note: "모든 소프트웨어의 최종 실행 대상이며, 전원이 공급되어야 동작하는 물리 부품입니다."
  }
];

export default function OSHierarchy() {
  const [currentIndex, setCurrentIndex] = useState(2); // Start at Kernel
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const selectedLayer = LAYERS[currentIndex];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % LAYERS.length);
      }, 3000 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentIndex((prev) => (prev + 1) % LAYERS.length);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setCurrentIndex((prev) => (prev - 1 + LAYERS.length) % LAYERS.length);
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-12">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3">
            System Architecture
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-3 break-keep">
            <Layers className="w-8 h-8 text-blue-500" />
            운영체제 계층 구조
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">시스템의 수직적 계층 구조와 각 인터페이스의 역할을 시각적으로 탐색합니다.</p>
        </div>

        {/* Global Control Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-inner">
           <div className="flex items-center gap-1">
              <button 
                onClick={handlePrev}
                className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-4 rounded-2xl shadow-xl transition-all ${isPlaying ? "bg-rose-500 text-white" : "bg-blue-600 text-white"}`}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
              <button 
                onClick={handleNext}
                className="p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 transition-all"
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
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
           </div>
           <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
           <div className="px-4 text-[11px] font-black text-zinc-400 uppercase tracking-tighter">
              Step {currentIndex + 1} / {LAYERS.length}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch min-h-[500px]">
        {/* Layer Stack */}
        <div className="flex flex-col gap-4 relative justify-center">
          {LAYERS.map((layer, idx) => (
            <motion.button
              key={layer.id}
              whileHover={{ scale: 1.02, x: 10 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setIsPlaying(false);
                setCurrentIndex(idx);
              }}
              className={`relative flex items-center gap-5 p-6 rounded-[28px] border-2 transition-all duration-300 ${
                currentIndex === idx 
                ? `${layer.color} text-white border-transparent shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] translate-x-4` 
                : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 text-zinc-400 hover:border-zinc-200 dark:hover:border-zinc-700"
              }`}
            >
              <div className={`p-3 rounded-2xl ${currentIndex === idx ? "bg-white/20" : "bg-zinc-50 dark:bg-zinc-800"}`}>
                {layer.icon}
              </div>
              <div className="text-left">
                <span className="font-black text-sm md:text-lg tracking-tight uppercase">{layer.name}</span>
              </div>
              {currentIndex === idx && (
                <motion.div 
                  layoutId="indicator" 
                  className="absolute left-[-16px] w-2 h-12 bg-white rounded-full"
                />
              )}
            </motion.button>
          ))}
          
          {/* Vertical Arrows Decoration */}
          <div className="absolute left-[38px] top-20 bottom-20 w-px bg-gradient-to-b from-transparent via-zinc-200 dark:via-zinc-800 to-transparent scale-y-110 -z-10" />
        </div>

        {/* Detail View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLayer.id}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            className="p-10 rounded-[48px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl relative overflow-hidden flex flex-col"
          >
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-64 h-64 blur-[120px] opacity-10 ${selectedLayer.color}`} />

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-4 mb-8">
                <div className={`p-4 rounded-3xl ${selectedLayer.color} text-white shadow-2xl ring-4 ring-white dark:ring-zinc-900`}>
                  {selectedLayer.icon}
                </div>
                <div>
                   <h4 className="text-2xl font-black text-zinc-900 dark:text-white uppercase italic tracking-tight">
                     {selectedLayer.name}
                   </h4>
                   <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">Operational Layer</div>
                </div>
              </div>

              <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed mb-10 break-keep font-medium">
                {selectedLayer.desc}
              </p>

              <div className="space-y-4">
                <div className="text-[11px] font-black uppercase text-zinc-400 tracking-widest border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-6">
                  Featured Components
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {selectedLayer.items.map((item, i) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      key={item}
                      className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-blue-500/30 transition-all break-keep"
                    >
                      <div className={`w-2 h-2 rounded-full ${selectedLayer.color}`} />
                      {item}
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <div className="mt-auto pt-10">
                <div className="flex items-start gap-4 p-6 rounded-[32px] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 relative group overflow-hidden">
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-all ${selectedLayer.color}`} />
                  <div className={`p-3 rounded-2xl ${selectedLayer.color} text-white shadow-lg`}>
                    <Info className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 font-bold leading-relaxed break-keep">
                    {selectedLayer.note}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Info({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
    </svg>
  );
}
