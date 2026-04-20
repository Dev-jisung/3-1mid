"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Laptop, Server, Printer, Router, 
  ArrowRight, Zap, Info, Activity,
  Maximize2, Minimize2, Share2, Database
} from "lucide-react";

/**
 * NetworkBasics.tsx
 * 1. Network Topology: Visualizing nodes connected to a central hub.
 * 2. Bandwidth Visualization: Demonstrating the concept of bandwidth using a pipe metaphor.
 */

export default function NetworkBasics() {
  const [view, setView] = useState<"topology" | "bandwidth">("topology");

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto transition-all duration-700">
      {/* Header & Toggle */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Network Fundamentals
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <Activity className="w-8 h-8 text-blue-500" />
            {view === "topology" ? "네트워크 토폴로지 이해" : "대역폭(Bandwidth)의 개념"}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">
            {view === "topology" 
              ? "여러 단말기가 중앙 장치를 통해 연결되어 자원을 공유하는 구조를 시각화합니다." 
              : "데이터가 전송되는 통로의 넓이(대역폭)와 데이터 흐름의 관계를 시뮬레이션합니다."}
          </p>
        </div>

        <div className="flex p-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
          <button 
            onClick={() => setView("topology")}
            className={`px-6 py-3 rounded-2xl text-xs font-black uppercase transition-all ${view === "topology" ? "bg-white dark:bg-zinc-800 text-blue-600 shadow-lg" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            Topology
          </button>
          <button 
            onClick={() => setView("bandwidth")}
            className={`px-6 py-3 rounded-2xl text-xs font-black uppercase transition-all ${view === "bandwidth" ? "bg-white dark:bg-zinc-800 text-blue-600 shadow-lg" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            Bandwidth
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === "topology" ? (
          <TopologyView key="topology" />
        ) : (
          <BandwidthView key="bandwidth" />
        )}
      </AnimatePresence>
    </div>
  );
}

function TopologyView() {
  const nodes = [
    { id: "pc1", icon: <Laptop className="w-6 h-6" />, label: "PC 01", x: -200, y: -100 },
    { id: "pc2", icon: <Laptop className="w-6 h-6" />, label: "PC 02", x: -200, y: 100 },
    { id: "server", icon: <Server className="w-6 h-6" />, label: "Database Server", x: 200, y: -100 },
    { id: "printer", icon: <Printer className="w-6 h-6" />, label: "Network Printer", x: 200, y: 100 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="relative h-[450px] flex items-center justify-center bg-zinc-50/50 dark:bg-zinc-900/20 rounded-[48px] border-4 border-dashed border-zinc-100 dark:border-zinc-800 p-10 overflow-hidden"
    >
      {/* Central Hub (Router/Switch) */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="w-24 h-24 rounded-[32px] bg-indigo-600 shadow-[0_20px_50px_rgba(79,70,229,0.4)] flex items-center justify-center text-white"
        >
          <Router className="w-10 h-10" />
        </motion.div>
        <div className="mt-4 text-[10px] font-black uppercase text-indigo-500 tracking-[0.3em]">Central Switch</div>
      </div>

      {/* Nodes & Connections */}
      {nodes.map((node) => (
        <React.Fragment key={node.id}>
          {/* Connection Line */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
             <motion.line 
               x1="50%" y1="50%" 
               x2={`calc(50% + ${node.x}px)`} y2={`calc(50% + ${node.y}px)`}
               stroke="currentColor" strokeWidth="2" strokeDasharray="8 8"
               className="text-zinc-200 dark:text-zinc-800"
               initial={{ pathLength: 0 }}
               animate={{ pathLength: 1 }}
               transition={{ duration: 1.5, delay: 0.5 }}
             />
             {/* Animated Packet */}
             <motion.circle 
               r="4" fill="#4f46e9"
               animate={{ 
                 cx: ["50%", `calc(50% + ${node.x}px)`, "50%"],
                 cy: ["50%", `calc(50% + ${node.y}px)`, "50%"]
               }}
               transition={{ repeat: Infinity, duration: 3 + Math.random() * 2, ease: "linear" }}
             />
          </svg>

          {/* Node Box */}
          <motion.div 
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: 1, x: node.x, y: node.y }}
            className="absolute p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col items-center gap-3 group hover:scale-110 transition-transform cursor-pointer"
          >
             <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-blue-500 transition-colors">
                {React.cloneElement(node.icon as React.ReactElement<{ className?: string }>, { className: "w-6 h-6" })}
             </div>
             <div className="flex flex-col items-center leading-none">
                <span className="text-[10px] font-black uppercase text-zinc-400 mb-1">Terminal</span>
                <span className="text-xs font-black dark:text-white italic">{node.label}</span>
             </div>
          </motion.div>
        </React.Fragment>
      ))}

      {/* Legend Card */}
      <div className="absolute bottom-8 right-8 p-6 rounded-3xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-[200px]">
         <h4 className="text-[10px] font-black uppercase text-blue-500 mb-2 flex items-center gap-2 italic">
           <Share2 className="w-3 h-3" /> 자원 공유의 이점
         </h4>
         <p className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 leading-relaxed">
           프린터나 서버 같은 주변장치를 연결하여 모든 사용자가 공유할 수 있습니다.
         </p>
      </div>
    </motion.div>
  );
}

function BandwidthView() {
  const [bandwidth, setBandwidth] = useState(50); // 0 to 100

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-12"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
         {/* Pipe Visualization */}
         <div className="md:col-span-8 p-12 rounded-[56px] bg-zinc-950 border-8 border-zinc-900 shadow-inner relative overflow-hidden h-[300px] flex items-center">
            {/* Background Pipe Structure */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-40 bg-zinc-900 border-y-2 border-zinc-800/50" />
            
            {/* Bandwidth Pipe (Dynamic) */}
            <motion.div 
              animate={{ height: `${20 + bandwidth * 1.5}px` }}
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-blue-500/20 border-y-2 border-blue-500/50 flex items-center justify-center overflow-hidden"
            >
               {/* Flowing Data Particles */}
               {[...Array(15)].map((_, i) => (
                 <motion.div
                   key={i}
                   initial={{ x: -100 }}
                   animate={{ x: 1200 }}
                   transition={{ 
                     repeat: Infinity, 
                     duration: 2 / (bandwidth / 50 + 0.5), 
                     delay: i * 0.2,
                     ease: "linear"
                   }}
                   className="absolute w-8 h-2 bg-blue-400 rounded-full blur-[1px] opacity-40 shadow-[0_0_10px_rgba(96,165,250,0.8)]"
                   style={{ top: `${Math.random() * 80 + 10}%` }}
                 />
               ))}
            </motion.div>

            {/* Labels */}
            <div className="relative z-10 w-full flex justify-between px-10">
               <div className="flex flex-col items-center">
                  <div className="text-[10px] font-black text-blue-400 uppercase italic mb-1 tracking-widest">Source</div>
                  <Database className="w-8 h-8 text-white opacity-20" />
               </div>
               <div className="flex flex-col items-center">
                  <div className="text-[10px] font-black text-blue-400 uppercase italic mb-1 tracking-widest">Destination</div>
                  <Laptop className="w-8 h-8 text-white opacity-20" />
               </div>
            </div>
         </div>

         {/* Control Panel */}
         <div className="md:col-span-4 space-y-6">
            <div className="p-8 rounded-[40px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
               <div className="flex items-center gap-3 mb-8">
                  <Maximize2 className="w-5 h-5 text-blue-500" />
                  <h4 className="text-sm font-black uppercase dark:text-white">대역폭 조절</h4>
               </div>
               
               <div className="space-y-8">
                  <div className="space-y-4">
                     <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400">
                        <span>Pipe Width</span>
                        <span className="text-blue-500">{bandwidth}%</span>
                     </div>
                     <input 
                       type="range" min="10" max="100" value={bandwidth}
                       onChange={(e) => setBandwidth(parseInt(e.target.value))}
                       className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                     />
                  </div>
                  
                  <div className="p-5 rounded-3xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                     <div className="flex items-center gap-2 mb-2 text-rose-500">
                        <Zap className="w-4 h-4 fill-current" />
                        <span className="text-[10px] font-black uppercase">Core Concept</span>
                     </div>
                     <p className="text-[11px] font-bold text-zinc-500 leading-relaxed break-keep">
                        대역폭(Bandwidth)은 데이터가 흐르는 통로의 굵기입니다. 대역폭이 넓을수록 한 번에 더 많은 데이터를 보낼 수 있습니다.
                     </p>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
         <div className="p-10 rounded-[48px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-5 blur-3xl transition-transform group-hover:scale-150" />
            <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight mb-4 flex items-center gap-3">
               <Info className="w-6 h-6 text-blue-500" /> 패킷(Packet)이란?
            </h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               네트워크를 통해 전송되는 데이터의 **최소 단위**입니다. 큰 데이터를 쪼개서 보내고, 수신 측에서 다시 조립하는 방식을 사용합니다.
            </p>
         </div>
         <div className="p-10 rounded-[48px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-5 blur-3xl transition-transform group-hover:scale-150" />
            <h4 className="text-lg font-black dark:text-white uppercase italic tracking-tight mb-4 flex items-center gap-3">
               <Zap className="w-6 h-6 text-emerald-500" /> 대역폭 vs 속도
            </h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold leading-relaxed break-keep">
               속도는 데이터가 얼마나 빠르게 이동하느냐의 문제라면, 대역폭은 **단위 시간당 전송 가능한 양**을 의미합니다. 도로의 차선 수에 비유할 수 있습니다.
            </p>
         </div>
      </div>
    </motion.div>
  );
}
