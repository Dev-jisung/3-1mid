"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart3, Activity, Clock, Zap, 
  Target, TrendingUp, Info
} from "lucide-react";

/**
 * 운영체제 성능 지표 비교 (OSMetricsComparison)
 * - 처리량 (Throughput), 응답 시간 (Response Time), 자원 이용률 (Utilization) 비교
 * - 각 시대별(Batch, Multiprogramming, Time-sharing) 성능 변화 시뮬레이션
 */

interface MetricData {
  era: string;
  throughput: number; // 0-100
  responseTime: number; // 0-100 (높을수록 좋지 않음, 여기선 '빠르기'로 표현)
  utilization: number; // 0-100
  desc: string;
}

const METRICS_DATA: MetricData[] = [
  {
    era: "Batch Processing",
    throughput: 30,
    responseTime: 10,
    utilization: 40,
    desc: "순차적으로 하나씩 처리하여 처리량이 매우 낮고, 대기 시간이 깁니다."
  },
  {
    era: "Multiprogramming",
    throughput: 70,
    responseTime: 40,
    utilization: 85,
    desc: "CPU 유휴 시간을 최소화하여 이용률과 처리량을 비약적으로 높였습니다."
  },
  {
    era: "Time-sharing",
    throughput: 95,
    responseTime: 98,
    utilization: 90,
    desc: "응답 속도를 최우선으로 하여 사용자 경험을 극대화한 현대적 시스템입니다."
  }
];

export default function OSMetricsComparison() {
  const [activeEra, setActiveEra] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveEra((prev) => (prev + 1) % METRICS_DATA.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="my-10 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-2xl">
      <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-blue-500 text-white shadow-lg">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 tracking-tight">OS Performance Metrics</h3>
            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Efficiency vs Responsiveness</p>
          </div>
        </div>
        
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
           {METRICS_DATA.map((data, idx) => (
             <button
               key={data.era}
               onClick={() => setActiveEra(idx)}
               className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all ${
                 activeEra === idx ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-700"
               }`}
             >
               {data.era.split(' ')[0]}
             </button>
           ))}
        </div>
      </div>

      <div className="p-8 md:p-12 h-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
           {/* Metric Charts */}
           <div className="space-y-8">
              <MetricBar 
                label="Throughput (처리량)" 
                value={METRICS_DATA[activeEra].throughput} 
                icon={<Zap className="w-4 h-4" />} 
                color="bg-blue-500"
              />
              <MetricBar 
                label="Response Time (응답성)" 
                value={METRICS_DATA[activeEra].responseTime} 
                icon={<Clock className="w-4 h-4" />} 
                color="bg-amber-500"
              />
              <MetricBar 
                label="CPU Utilization (이용률)" 
                value={METRICS_DATA[activeEra].utilization} 
                icon={<Activity className="w-4 h-4" />} 
                color="bg-emerald-500"
              />
           </div>

           {/* Era Card */}
           <AnimatePresence mode="wait">
              <motion.div
                key={activeEra}
                initial={{ opacity: 0, scale: 0.95, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: -20 }}
                className="relative p-8 rounded-[40px] bg-zinc-900 text-white overflow-hidden shadow-2xl h-full flex flex-col justify-center"
              >
                 {/* Decorative Circle */}
                 <div className="absolute top-[-50px] right-[-50px] w-48 h-48 rounded-full bg-blue-500/10 blur-[60px]" />
                 
                 <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest mb-6">
                      Era Spotlight
                    </div>
                    <h4 className="text-3xl font-black mb-4 bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent italic">
                       {METRICS_DATA[activeEra].era}
                    </h4>
                    <p className="text-sm text-zinc-400 leading-relaxed font-medium mb-8">
                       {METRICS_DATA[activeEra].desc}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-3xl bg-white/5 border border-white/10">
                          <Target className="w-4 h-4 text-blue-400 mb-2" />
                          <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Success Metric</div>
                          <div className="text-xs font-black text-white">처리 효율 극대화</div>
                       </div>
                       <div className="p-4 rounded-3xl bg-white/5 border border-white/10">
                          <TrendingUp className="w-4 h-4 text-emerald-400 mb-2" />
                          <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Innovation</div>
                          <div className="text-xs font-black text-white">자동 자원 스케줄링</div>
                       </div>
                    </div>
                 </div>
              </motion.div>
           </AnimatePresence>
        </div>
        
        {/* Comparison Note */}
        <div className="mt-12 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 flex items-start gap-4">
           <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
              <Info className="w-5 h-5" />
           </div>
           <div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                 오늘날의 운영체제(Time-sharing)는 <b>처리량</b>보다는 사용자가 느끼는 <b>응답 시간</b>을 최소화하는 것에 더 큰 비중을 둡니다. 시계가 째깍거리는 짧은 시간(Time Quantum)마다 프로세스를 교체하기 때문에 모든 사용자가 동시에 컴퓨터를 쓰고 있는 듯한 느낌을 받게 됩니다.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}

function MetricBar({ label, value, icon, color }: { label: string, value: number, icon: any, color: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300 font-black text-[11px] uppercase tracking-wide">
          <span className={`p-1 rounded-md ${color} text-white`}>{icon}</span>
          {label}
        </div>
        <span className="text-xs font-black text-zinc-900 dark:text-white">{value}%</span>
      </div>
      <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-[2px]">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
          className={`h-full rounded-full ${color} shadow-[0_0_10px_rgba(0,0,0,0.1)]`}
        />
      </div>
    </div>
  );
}
