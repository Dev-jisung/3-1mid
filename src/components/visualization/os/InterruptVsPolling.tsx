"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, Eye, Cpu, HardDrive, 
  ArrowRight, Activity, Clock, Zap,
  Pause, Play, RotateCcw, Terminal
} from "lucide-react";

/**
 * 인터럽트 vs 폴링 비교 시각화 (InterruptVsPolling)
 * - 폴링: CPU가 주기적으로 장치 상태를 확인 (오버헤드 큼)
 * - 인터럽트: 장치가 완료 시 CPU에 알림 (효율적)
 * - 두 방식의 CPU 이용률 및 반응 속도 비교
 */

export default function InterruptVsPolling() {
  const [mode, setMode] = useState<"Polling" | "Interrupt">("Polling");
  const [cpuStatus, setCpuStatus] = useState<"Working" | "Checking" | "Handling">("Working");
  const [deviceStatus, setDeviceStatus] = useState<"Idle" | "Busy" | "Ready">("Idle");
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const reset = () => {
    setCpuStatus("Working");
    setDeviceStatus("Idle");
    setTimer(0);
    setIsPlaying(false);
    setLog([]);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const addLog = (msg: string) => {
    setLog(prev => [msg, ...prev].slice(0, 5));
  };

  const step = () => {
    setTimer(prev => prev + 1);

    if (mode === "Polling") {
      // 1. CPU works for 2s, then checks device
      if (timer % 5 === 0) {
        setCpuStatus("Checking");
        addLog("CPU: 장치 상태 확인 중... (Polling)");
        setTimeout(() => {
          if (deviceStatus === "Ready") {
            setCpuStatus("Handling");
            addLog("CPU: 데이터 읽기 시작!");
            setDeviceStatus("Idle");
            setTimeout(() => setCpuStatus("Working"), 1000);
          } else {
            setCpuStatus("Working");
            addLog("CPU: 아직 준비 안됨. 다시 작업 복귀.");
          }
        }, 800);
      }
    } else {
      // Interrupt mode
      // CPU works until device sends interrupt
      if (deviceStatus === "Ready" && cpuStatus !== "Handling") {
         setCpuStatus("Handling");
         addLog("CPU: 인터럽트 수신! ISR 실행.");
         setDeviceStatus("Idle");
         setTimeout(() => setCpuStatus("Working"), 1000);
      }
    }

    // Device logic: Every 15s it becomes ready
    if (timer > 0 && timer % 12 === 0 && deviceStatus === "Idle") {
       setDeviceStatus("Busy");
       addLog("Device: 작업 시작...");
       setTimeout(() => {
         setDeviceStatus("Ready");
         addLog("Device: 작업 완료! (Ready)");
       }, 3000);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(step, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, timer, deviceStatus, mode]);

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Interrupt vs Polling</h3>
            <p className="text-[10px] text-zinc-500 font-medium">I/O 처리 방식의 효율성 비교</p>
          </div>
        </div>
        <div className="flex-1" />
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl gap-1">
          {(["Polling", "Interrupt"] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); reset(); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === m ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {m === "Polling" ? "폴링 (Polling)" : "인터럽트 (Interrupt)"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-8 space-y-12">
        {/* Comparison Area */}
        <div className="flex flex-col md:flex-row items-center justify-around gap-16 relative">
          
          {/* CPU Entity */}
          <div className="text-center space-y-4">
             <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Processor (CPU)</div>
             <motion.div 
               animate={cpuStatus === "Checking" ? { x: [0, 20, 0] } : cpuStatus === "Handling" ? { scale: [1, 1.1, 1] } : {}}
               className={`w-32 h-32 rounded-3xl border-4 flex flex-col items-center justify-center transition-all duration-500 ${
                 cpuStatus === "Working" ? "border-blue-200 bg-blue-50/10" :
                 cpuStatus === "Checking" ? "border-amber-400 bg-amber-400/10 shadow-[0_0_20px_rgba(251,191,36,0.2)]" :
                 "border-emerald-500 bg-emerald-500/10"
               }`}
             >
                <Cpu className={`w-8 h-8 mb-2 ${cpuStatus === "Working" ? "text-blue-500" : cpuStatus === "Checking" ? "text-amber-500" : "text-emerald-500"}`} />
                <span className="text-xs font-black dark:text-zinc-100">{cpuStatus}</span>
             </motion.div>
             <div className="h-6">
                {cpuStatus === "Checking" && <div className="text-[9px] text-amber-600 font-bold animate-pulse">"다 됐나요? (Checking...)"</div>}
             </div>
          </div>

          {/* Connection Line */}
          <div className="flex-1 max-w-[200px] h-px bg-zinc-200 dark:bg-zinc-800 relative">
             {mode === "Polling" && cpuStatus === "Checking" && (
                <motion.div 
                  initial={{ left: 0 }} 
                  animate={{ left: "100%" }} 
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-amber-400 blur-sm"
                />
             )}
             {mode === "Interrupt" && deviceStatus === "Ready" && (
                <motion.div 
                  initial={{ right: 0 }} 
                  animate={{ right: "100%" }} 
                  transition={{ duration: 0.5 }}
                  className="absolute top-1/2 -translate-y-1/2 flex items-center gap-2"
                >
                   <Bell className="w-5 h-5 text-rose-500 animate-bounce" />
                   <div className="text-[10px] font-black text-rose-500 uppercase">Interrupt!</div>
                </motion.div>
             )}
          </div>

          {/* Device Entity */}
          <div className="text-center space-y-4">
             <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">I/O Device</div>
             <div className={`w-32 h-32 rounded-3xl border-4 flex flex-col items-center justify-center transition-all duration-500 ${
               deviceStatus === "Idle" ? "border-zinc-200 bg-zinc-50/50" :
               deviceStatus === "Busy" ? "border-indigo-400 bg-indigo-400/10 animate-pulse" :
               "border-emerald-500 bg-emerald-500/10"
             }`}>
                <HardDrive className={`w-8 h-8 mb-2 ${deviceStatus === "Idle" ? "text-zinc-300" : deviceStatus === "Busy" ? "text-indigo-500" : "text-emerald-500"}`} />
                <span className="text-xs font-black dark:text-zinc-100">{deviceStatus}</span>
             </div>
             <div className="h-6" />
          </div>
        </div>

        {/* Explain Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                 <Zap className="w-4 h-4 text-blue-500" />
                 <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-widest">특성 비교</span>
              </div>
              
              <div className={`p-5 rounded-2xl border-2 transition-all ${mode === "Polling" ? "border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/20 shadow-lg" : "border-zinc-100 dark:border-zinc-800 opacity-50"}`}>
                 <div className="flex items-center gap-2 mb-2">
                    <Eye className="w-4 h-4 text-amber-500" />
                    <h4 className="text-xs font-bold dark:text-white">폴링 (Polling)</h4>
                 </div>
                 <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                   CPU가 수시로 장치의 상태 레지스터를 읽어 완료 여부를 확인합니다. 
                   장치가 느릴 경우 <b>CPU 자원이 낭비(Busy Waiting)</b>되는 치명적인 단점이 있습니다.
                 </p>
              </div>

              <div className={`p-5 rounded-2xl border-2 transition-all ${mode === "Interrupt" ? "border-indigo-200 bg-indigo-50/30 dark:border-indigo-900/40 dark:bg-indigo-950/20 shadow-lg" : "border-zinc-100 dark:border-zinc-800 opacity-50"}`}>
                 <div className="flex items-center gap-2 mb-2">
                    <Bell className="w-4 h-4 text-indigo-500" />
                    <h4 className="text-xs font-bold dark:text-white">인터럽트 (Interrupt)</h4>
                 </div>
                 <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                   CPU는 자신의 일을 하다가, 장치가 작업이 끝나면 신호를 보냅니다. 
                   CPU는 그제서야 일을 멈추고 데이터를 처리하므로 <b>자원 효율성이 매우 높습니다.</b>
                 </p>
              </div>
           </div>

           <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Real-time Simulation Log</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <button onClick={reset} className="text-zinc-500 hover:text-white"><RotateCcw className="w-3 h-3" /></button>
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-10 h-6 flex items-center justify-center rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
                    >
                       {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
                    </button>
                 </div>
              </div>

              <div className="space-y-3 min-h-[160px]">
                 <AnimatePresence initial={false}>
                    {log.map((m, i) => (
                      <motion.div 
                        key={`${m}-${i}`}
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }}
                        className="font-mono text-[11px] text-emerald-400/80 flex gap-3"
                      >
                         <span className="text-zinc-700">[{timer}s]</span>
                         <span>{m}</span>
                      </motion.div>
                    ))}
                 </AnimatePresence>
                 {log.length === 0 && (
                   <div className="text-[11px] text-zinc-700 italic font-mono uppercase tracking-widest">
                     System matching... Standby for input.
                   </div>
                 )}
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-800">
                 <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 uppercase">
                    <span>Efficiency Rate</span>
                    <span className={mode === "Interrupt" ? "text-emerald-500" : "text-amber-500"}>
                       {mode === "Interrupt" ? "OPTIMIZED (98%)" : "SUB-OPTIMAL (42%)"}
                    </span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
