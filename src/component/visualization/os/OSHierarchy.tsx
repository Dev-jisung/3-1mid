"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MonitorIcon, 
  CpuIcon, 
  LayersIcon, 
  TerminalIcon, 
  HardDriveIcon,
  SearchIcon,
  ActivityIcon,
  ShieldCheckIcon
} from "lucide-react";
import { BaseVizWrapper } from "../shared/BaseVizWrapper";
import { StepIndicator } from "../shared/StepIndicator";
import { PlayControlBar } from "../shared/PlayControlBar";

const LAYERS = [
  {
    id: "user",
    name: "User / Applications",
    color: "bg-rose-500",
    icon: <MonitorIcon className="w-6 h-6" />,
    desc: "최상위 계층으로, 사용자가 직접 사용하는 웹 브라우저, 워드 프로세서, 게임 등의 응용 프로그램이 위치합니다.",
    items: ["Web Browser", "Office Suite", "IDE", "Media Player"],
    note: "하드웨어를 직접 제어할 수 없으며, 모든 요청은 시스템 호출을 통해 커널에 전달됩니다."
  },
  {
    id: "libraries",
    name: "Standard Libraries",
    color: "bg-orange-500",
    icon: <SearchIcon className="w-6 h-6" />,
    desc: "응용 프로그램이 커널 기능을 쉽게 사용할 수 있도록 돕는 라이브러리 계층입니다. (예: C 표준 라이브러리, API 등)",
    items: ["libc", "Win32 API", "POSIX", "Graphics Library"],
    note: "시스템 호출(System Call)을 래핑하여 개발자에게 편리한 인터페이스를 제공합니다."
  },
  {
    id: "kernel",
    name: "Kernel (The Core)",
    color: "bg-blue-600",
    icon: <CpuIcon className="w-6 h-6" />,
    desc: "운영체제의 핵심으로, 하드웨어 자원을 직접 관리하고 프로세스 스케줄링, 메모리 할당 등을 수행합니다.",
    items: ["Scheduler", "Memory Manager", "File System", "I/O Manager"],
    note: "커널 모드(Privileged Mode)에서 실행되며 시스템의 전권을 가집니다."
  },
  {
    id: "drivers",
    name: "Device Drivers",
    color: "bg-teal-500",
    icon: <TerminalIcon className="w-6 h-6" />,
    desc: "특정 하드웨어 장치와 통신하기 위한 소프트웨어 계층입니다. 하드웨어 고유의 명령어를 커널이 이해할 수 있게 번역합니다.",
    items: ["GPU Driver", "Disk Driver", "NIC Driver", "USB Driver"],
    note: "새로운 하드웨어를 설치할 때 운영체제가 해당 장치를 인식하게 해줍니다."
  },
  {
    id: "hardware",
    name: "Hardware (Physical)",
    color: "bg-zinc-800",
    icon: <HardDriveIcon className="w-6 h-6" />,
    desc: "실제 물리적인 연산과 저장이 일어나는 계층입니다. CPU, RAM, 저장장치 등이 포함됩니다.",
    items: ["CPU", "RAM", "SSD/HDD", "Motherboard"],
    note: "운영체제가 최종적으로 제어하고자 하는 대상입니다."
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

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentIndex(2); // Default to Kernel
  };

  return (
    <BaseVizWrapper
      title="운영체제 계층 구조"
      description="시스템의 수직적 계층 구조와 각 인터페이스의 역할을 시각적으로 탐색합니다."
    >
      <div className="p-8 md:p-12 flex flex-col gap-8 h-full">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <StepIndicator currentStep={currentIndex + 1} totalSteps={LAYERS.length} />
          <PlayControlBar
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onReset={handleReset}
            speed={speed}
            onSpeedChange={setSpeed}
          />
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
    </BaseVizWrapper>
  );
}

function Info({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
    </svg>
  );
}
