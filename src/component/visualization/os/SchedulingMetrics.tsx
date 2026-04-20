"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Clock, ArrowRight, Zap, Target, 
  CheckCircle2, AlertCircle, Info, Timer
} from "lucide-react";

/**
 * 스케줄링 평가 지표 시각화 (SchedulingMetrics)
 * - 반환시간(Turnaround), 응답시간(Response), 대기시간(Waiting), 실행시간(Burst)의 구간을 시각적으로 설명
 */

type MetricType = "Response" | "Waiting" | "Burst" | "Turnaround";

interface MetricInfo {
  id: MetricType;
  label: string;
  koLabel: string;
  color: string;
  desc: string;
  formula?: string;
}

const METRICS: MetricInfo[] = [
  { 
    id: "Response", 
    label: "Response Time", 
    koLabel: "응답 시간", 
    color: "bg-amber-500", 
    desc: "작업이 도착(Arrival)한 후, 최초로 CPU를 할당받기까지 걸린 시간입니다. 사용자 인터랙티브 시스템에서 가장 중요한 지표입니다.",
    formula: "첫 실행 시각 - 도착 시각"
  },
  { 
    id: "Waiting", 
    label: "Waiting Time", 
    koLabel: "대기 시간", 
    color: "bg-rose-500", 
    desc: "프로세스가 준비 큐(Ready Queue)에서 CPU 할당을 기다리며 보낸 모든 시간의 합입니다.",
    formula: "반환 시간 - 실행 시간"
  },
  { 
    id: "Burst", 
    label: "Execution (Burst) Time", 
    koLabel: "실행 시간", 
    color: "bg-indigo-600", 
    desc: "프로세스가 실제로 CPU를 점유하여 연산을 수행한 순수 시간입니다.",
    formula: "연산에 최대로 필요한 시간"
  },
  { 
    id: "Turnaround", 
    label: "Turnaround Time", 
    koLabel: "반환 시간", 
    color: "bg-emerald-500", 
    desc: "작업이 도착한 시점부터 모든 실행을 마치고 종료될 때까지 걸린 전체 시간입니다.",
    formula: "종료 시각 - 도착 시각"
  }
];

export default function SchedulingMetrics() {
  const [hovered, setHovered] = useState<MetricType | null>(null);

  return (
    <div className="my-12 rounded-[48px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-10 md:p-16 shadow-2xl max-w-[1280px] mx-auto overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">
            Performance Evaluation Criteria
          </div>
          <h3 className="text-4xl font-black text-zinc-900 dark:text-zinc-100 leading-tight italic break-keep">
            스케줄링 평가 지표: <span className="text-indigo-600">누가 더 효율적인가?</span>
          </h3>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 mt-4 leading-relaxed break-keep font-medium">
            알고리즘의 성능을 평가할 때 가장 핵심이 되는 4가지 시간 개념을 타임라인을 통해 직관적으로 비교합니다.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-50 dark:bg-zinc-900 px-6 py-3 rounded-2xl border border-zinc-100 dark:border-zinc-800">
           <Info className="w-4 h-4 text-indigo-500" />
           Hover components to see details
        </div>
      </div>

      {/* Main Timeline Visualization */}
      <div className="relative mb-24 py-16 px-4 bg-zinc-50/50 dark:bg-zinc-900/20 rounded-[40px] border border-dashed border-zinc-200 dark:border-zinc-800">
         
         {/* Time Rulers */}
         <div className="absolute top-0 inset-x-10 h-full flex justify-between pointer-events-none opacity-10">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => (
              <div key={t} className="flex flex-col items-center">
                 <div className="h-full w-px bg-zinc-900 dark:bg-zinc-100" />
                 <span className="text-[10px] font-black mt-2">t={t}</span>
              </div>
            ))}
         </div>

         {/* The Process Bar */}
         <div className="relative z-10 space-y-20">
            
            {/* Arrival Marker */}
            <div className="absolute left-[10%] -top-10 flex flex-col items-center">
               <div className="px-3 py-1 bg-zinc-900 text-white text-[9px] font-black rounded-lg mb-2 uppercase italic">Arrival (t=1)</div>
               <div className="w-4 h-4 rounded-full bg-zinc-900 border-4 border-white dark:border-zinc-950 shadow-xl" />
            </div>

            {/* Main Gantt Activity */}
            <div className="relative h-24 w-full bg-zinc-200/50 dark:bg-zinc-800/30 rounded-3xl overflow-hidden flex items-center shadow-inner">
               {/* 1-3: Wait (Response Zone Start) */}
               <motion.div 
                 onMouseEnter={() => setHovered("Response")}
                 onMouseLeave={() => setHovered(null)}
                 className="absolute left-[10%] w-[20%] h-full bg-amber-500/20 flex items-center justify-center border-r border-dashed border-amber-500/30 transition-colors hover:bg-amber-500/30 cursor-help"
               >
                 <span className="text-[9px] font-black text-amber-600 uppercase">Wait (Initial)</span>
               </motion.div>

               {/* 3-6: Execution 1 */}
               <motion.div 
                 onMouseEnter={() => setHovered("Burst")}
                 onMouseLeave={() => setHovered(null)}
                 className="absolute left-[30%] w-[30%] h-12 bg-indigo-600 rounded-xl mx-1 shadow-2xl flex items-center justify-center text-white text-[10px] font-black italic cursor-help"
                 animate={{ scale: hovered === "Burst" ? 1.05 : 1 }}
               >
                 CPU BURST 1
               </motion.div>

               {/* 6-8: Wait (Preempted or I/O) */}
               <motion.div 
                 onMouseEnter={() => setHovered("Waiting")}
                 onMouseLeave={() => setHovered(null)}
                 className="absolute left-[60%] w-[20%] h-full bg-rose-500/10 flex items-center justify-center border-x border-dashed border-rose-500/30 hover:bg-rose-500/20 cursor-help"
               >
                  <span className="text-[9px] font-black text-rose-500 uppercase">Ready Queue</span>
               </motion.div>

               {/* 8-10: Execution 2 */}
               <motion.div 
                 onMouseEnter={() => setHovered("Burst")}
                 onMouseLeave={() => setHovered(null)}
                 className="absolute left-[80%] w-[20%] h-12 bg-indigo-600 rounded-xl mx-1 shadow-2xl flex items-center justify-center text-white text-[10px] font-black italic cursor-help"
                 animate={{ scale: hovered === "Burst" ? 1.05 : 1 }}
               >
                 CPU BURST 2
               </motion.div>

               {/* Completion Marker */}
               <div className="absolute left-[100%] h-full flex flex-col items-center">
                  <div className="h-full w-1 flex flex-col justify-center">
                    <div className="h-32 w-px bg-emerald-500" />
                  </div>
                  <div className="px-3 py-1 bg-emerald-500 text-white text-[9px] font-black rounded-lg mt-2 uppercase italic">Complete (t=10)</div>
               </div>
            </div>

            {/* Brackets / Ranges */}
            <div className="relative h-40">
               {/* 1. Response Time Range */}
               <MetricRange 
                 start={10} end={30} y={0} color="amber" label="Response Time" 
                 active={hovered === "Response" || hovered === null}
                 onHover={() => setHovered("Response")}
               />

               {/* 2. Waiting Time Range (Split) */}
               <MetricRange 
                 start={10} end={30} y={60} color="rose" label="Wait 1" 
                 active={hovered === "Waiting" || hovered === null}
                 onHover={() => setHovered("Waiting")}
               />
               <MetricRange 
                 start={60} end={80} y={60} color="rose" label="Wait 2" 
                 active={hovered === "Waiting" || hovered === null}
                 onHover={() => setHovered("Waiting")}
                 hideLabel
               />

               {/* 3. Turnaround Time Range */}
               <MetricRange 
                 start={10} end={100} y={120} color="emerald" label="Turnaround Time (Total)" 
                 active={hovered === "Turnaround" || hovered === null}
                 onHover={() => setHovered("Turnaround")}
               />
            </div>
         </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {METRICS.map(m => (
           <motion.div 
             key={m.id}
             onMouseEnter={() => setHovered(m.id)}
             onMouseLeave={() => setHovered(null)}
             animate={{ 
               scale: hovered === m.id ? 1.02 : 1,
               borderColor: hovered === m.id ? "rgba(99, 102, 241, 0.5)" : "rgba(0,0,0,0.05)"
             }}
             className={`p-8 rounded-[32px] border-2 bg-zinc-50 dark:bg-zinc-900 transition-all cursor-default relative overflow-hidden ${hovered === m.id ? "shadow-2xl" : "shadow-sm"}`}
           >
              {hovered === m.id && (
                <motion.div layoutId="active-bg" className="absolute inset-0 bg-white dark:bg-zinc-800 opacity-50 pointer-events-none" />
              )}
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                   <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl ${m.color} flex items-center justify-center text-white shadow-lg`}>
                         <Timer className="w-6 h-6" />
                      </div>
                      <div>
                         <h4 className="text-xl font-black italic tracking-tight">{m.koLabel}</h4>
                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{m.label}</span>
                      </div>
                   </div>
                   {m.formula && (
                     <div className="px-4 py-2 bg-white dark:bg-black rounded-xl border border-zinc-100 dark:border-zinc-800 text-[10px] font-mono text-indigo-500 font-bold shadow-sm">
                        {m.formula}
                     </div>
                   )}
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium break-keep">
                   {m.desc}
                </p>
              </div>
           </motion.div>
         ))}
      </div>
    </div>
  );
}

function MetricRange({ start, end, y, color, label, active, onHover, hideLabel = false }: { 
  start: number, end: number, y: number, color: string, label: string, active: boolean, onHover: () => void, hideLabel?: boolean 
}) {
  const colorMap: any = {
    amber: "border-amber-500 text-amber-600",
    rose: "border-rose-500 text-rose-600",
    emerald: "border-emerald-500 text-emerald-600",
    indigo: "border-indigo-600 text-indigo-600"
  };

  return (
    <motion.div 
      onMouseEnter={onHover}
      initial={{ opacity: 0.3 }}
      animate={{ 
        opacity: active ? 1 : 0.1,
        y: y
      }}
      className={`absolute transition-all duration-500 cursor-pointer group`}
      style={{ left: `${start}%`, width: `${end - start}%` }}
    >
       <div className={`h-4 border-x-2 border-b-2 rounded-b-xl ${colorMap[color]} shadow-lg group-hover:h-6 transition-all`} />
       {!hideLabel && (
         <div className={`mt-2 text-center text-[10px] font-black uppercase tracking-tighter ${colorMap[color]}`}>
            {label}
         </div>
       )}
    </motion.div>
  );
}
