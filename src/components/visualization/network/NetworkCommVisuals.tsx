"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, Users, Radio, ArrowLeftRight, 
  RefreshCw, Play, RotateCcw, AlertTriangle, 
  Activity, Binary, ShieldCheck, Database,
  Laptop, Server, Box, Cpu
} from "lucide-react";

/**
 * NetworkCommVisuals.tsx
 * mode: "cast" | "duplex" | "error-check" | "switching"
 */

interface Props {
  mode: "cast" | "duplex" | "error-check" | "switching";
}

export default function NetworkCommVisuals({ mode }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [key, setKey] = useState(0); // For resetting animations

  const reset = () => {
    setIsPlaying(false);
    setKey(prev => prev + 1);
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-10 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
             {mode === "cast" && <Users className="w-6 h-6" />}
             {mode === "duplex" && <ArrowLeftRight className="w-6 h-6" />}
             {mode === "error-check" && <ShieldCheck className="w-6 h-6" />}
             {mode === "switching" && <RefreshCw className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-tighter italic">
              {mode === "cast" && "LAN Communication Modes"}
              {mode === "duplex" && "Transmission Direction"}
              {mode === "error-check" && "Error Detection Logic"}
              {mode === "switching" && "WAN Switching Methods"}
            </h3>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Interactive Simulation</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${isPlaying ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" : "bg-emerald-600 text-white shadow-lg hover:scale-105 active:scale-95"}`}
          >
            {isPlaying ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? "Stop" : "Simulate"}
          </button>
          <button 
            onClick={reset}
            className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-[32px] border-2 border-dashed border-zinc-100 dark:border-zinc-800 p-8 min-h-[400px] flex items-center justify-center overflow-hidden relative">
        <AnimatePresence mode="wait">
          <div key={key} className="w-full h-full flex items-center justify-center">
            {mode === "cast" && <CastSimulation isPlaying={isPlaying} />}
            {mode === "duplex" && <DuplexSimulation isPlaying={isPlaying} />}
            {mode === "error-check" && <ErrorCheckSimulation isPlaying={isPlaying} />}
            {mode === "switching" && <SwitchingSimulation isPlaying={isPlaying} />}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* 1. LAN Casting Simulation */
function CastSimulation({ isPlaying }: { isPlaying: boolean }) {
  const [castMode, setCastMode] = useState<"uni" | "multi" | "broad">("uni");
  
  const nodes = [
    { id: 1, x: 20, y: 50, label: "Sender", isSender: true },
    { id: 2, x: 80, y: 20, label: "Node A", target: true },
    { id: 3, x: 80, y: 50, label: "Node B", group: true },
    { id: 4, x: 80, y: 80, label: "Node C", group: true }
  ];

  return (
    <div className="w-full h-full flex flex-col gap-8">
      <div className="flex gap-4 justify-center">
        {["uni", "broad", "multi"].map(m => (
          <button 
            key={m}
            onClick={() => setCastMode(m as any)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${castMode === m ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-200 dark:border-zinc-800 text-zinc-400"}`}
          >
            {m}cast
          </button>
        ))}
      </div>

      <div className="relative flex-1 min-h-[300px]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.map(n => !n.isSender && (
            <line key={n.id} x1="20" y1="50" x2={n.x} y2={n.y} stroke="currentColor" strokeWidth="0.2" className="text-zinc-200 dark:text-zinc-800" strokeDasharray="2 2" />
          ))}
          {isPlaying && (
            <>
              {castMode === "uni" && (
                <motion.circle r="1.5" fill="#10b981" animate={{ cx: [20, 80], cy: [50, 20] }} transition={{ repeat: Infinity, duration: 1.5 }} />
              )}
              {castMode === "broad" && nodes.map(n => !n.isSender && (
                <motion.circle key={n.id} r="1.5" fill="#10b981" animate={{ cx: [20, n.x], cy: [50, n.y] }} transition={{ repeat: Infinity, duration: 1.5 }} />
              ))}
              {castMode === "multi" && nodes.map(n => n.group && (
                <motion.circle key={n.id} r="1.5" fill="#10b981" animate={{ cx: [20, n.x], cy: [50, n.y] }} transition={{ repeat: Infinity, duration: 1.5 }} />
              ))}
            </>
          )}
        </svg>

        {nodes.map(n => (
          <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${n.isSender ? "bg-emerald-500 text-white" : (castMode === "uni" && n.target) || (castMode === "multi" && n.group) || castMode === "broad" ? "bg-indigo-500 text-white" : "bg-white dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 text-zinc-300 opacity-50"}`}>
              {n.isSender ? <Send className="w-6 h-6" /> : <Laptop className="w-6 h-6" />}
            </div>
            <span className="text-[8px] font-black uppercase text-zinc-400">{n.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. Duplex Simulation */
function DuplexSimulation({ isPlaying }: { isPlaying: boolean }) {
  const [type, setType] = useState<"simplex" | "half" | "full">("half");
  const [collision, setCollision] = useState(false);

  useEffect(() => {
    if (isPlaying && type === "half") {
      const interval = setInterval(() => {
        setCollision(true);
        setTimeout(() => setCollision(false), 2000);
      }, 5000);
      return () => clearInterval(interval);
    } else {
      setCollision(false);
    }
  }, [isPlaying, type]);

  return (
    <div className="w-full h-full flex flex-col gap-12">
      <div className="flex gap-4 justify-center">
        {["simplex", "half", "full"].map(t => (
          <button 
            key={t}
            onClick={() => { setType(t as any); setCollision(false); }}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${type === t ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-200 dark:border-zinc-800 text-zinc-400"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="relative h-60 flex items-center justify-between px-10 md:px-20">
        <div className="flex flex-col items-center gap-2">
           <div className={`w-16 h-16 rounded-[28px] bg-white dark:bg-zinc-800 border-4 flex items-center justify-center shadow-xl transition-colors ${collision ? "border-rose-500 text-rose-500" : "border-emerald-500 text-emerald-500"}`}>
             <Laptop className="w-8 h-8" />
           </div>
           <span className="text-[10px] font-black uppercase text-zinc-400">Node A</span>
        </div>

        <div className="flex-1 flex flex-col gap-8 mx-10">
           {/* Channel 1: A -> B */}
           <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 px-2 flex items-center text-[8px] font-black text-zinc-400 uppercase opacity-30">Channel TX</div>
              {isPlaying && !collision && (
                <motion.div 
                  className="absolute top-1 bottom-1 w-8 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]"
                  animate={{ x: ["-20%", "1000%"] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                />
              )}
              {isPlaying && collision && (
                <motion.div 
                  className="absolute top-1 bottom-1 w-8 bg-rose-500 rounded-full"
                  animate={{ x: ["0%", "45%"], scale: [1, 1.5, 0], opacity: [1, 1, 0] }}
                  transition={{ duration: 1.5 }}
                />
              )}
           </div>

           {/* Channel 2: B -> A (Only for Full Duplex) */}
           <AnimatePresence mode="wait">
             {type === "full" ? (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                 className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full relative overflow-hidden"
               >
                  <div className="absolute right-0 top-0 bottom-0 px-2 flex items-center text-[8px] font-black text-zinc-400 uppercase opacity-30">Channel RX</div>
                  {isPlaying && (
                    <motion.div 
                      className="absolute top-1 bottom-1 w-8 bg-indigo-500 rounded-full shadow-[0_0_10px_#6366f1]"
                      animate={{ x: ["1000%", "-20%"] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    />
                  )}
               </motion.div>
             ) : (
               <div className="h-4 flex items-center justify-center">
                  <div className="text-[10px] font-black text-zinc-300 uppercase italic">
                    {type === "simplex" ? "One-Way Only" : "Shared Channel"}
                  </div>
               </div>
             )}
           </AnimatePresence>

           {/* Collision Overlay for Half Duplex */}
           {type === "half" && isPlaying && !collision && (
              <motion.div 
                className="absolute top-[40%] right-0 w-8 h-2 bg-indigo-500 rounded-full"
                animate={{ x: ["100%", "-500%"] }}
                transition={{ repeat: Infinity, duration: 3, delay: 1, ease: "linear" }}
              />
           )}
           
           {collision && (
             <motion.div 
               initial={{ scale: 0 }} animate={{ scale: 1 }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
             >
               <div className="bg-rose-500 p-3 rounded-full text-white shadow-2xl flex flex-col items-center">
                  <AlertTriangle className="w-8 h-8 animate-bounce" />
                  <span className="text-[8px] font-black uppercase mt-1">Collision!</span>
               </div>
             </motion.div>
           )}
        </div>

        <div className="flex flex-col items-center gap-2">
           <div className={`w-16 h-16 rounded-[28px] bg-white dark:bg-zinc-800 border-4 flex items-center justify-center shadow-xl transition-colors ${collision ? "border-rose-500 text-rose-500" : "border-indigo-500 text-indigo-500"}`}>
             <Laptop className="w-8 h-8" />
           </div>
           <span className="text-[10px] font-black uppercase text-zinc-400">Node B</span>
        </div>
      </div>
    </div>
  );
}

/* 3. Error Detection Simulation */
function ErrorCheckSimulation({ isPlaying }: { isPlaying: boolean }) {
  const [bits, setBits] = useState("1011001");
  const onesCount = bits.split("").filter(b => b === "1").length;
  const parity = onesCount % 2 === 0 ? "0" : "1";

  return (
    <div className="w-full flex flex-col gap-10 max-w-lg">
      <div className="space-y-4 text-center">
        <label className="text-[10px] font-black uppercase text-zinc-400 italic">Input Data Bits (Click to Toggle)</label>
        <div className="flex gap-2 justify-center">
          {bits.split("").map((b, i) => (
            <button 
              key={i} 
              onClick={() => {
                const newBits = bits.split("");
                newBits[i] = b === "1" ? "0" : "1";
                setBits(newBits.join(""));
              }}
              className={`w-10 h-14 md:w-12 md:h-16 rounded-xl text-xl font-black transition-all ${b === "1" ? "bg-emerald-500 text-white shadow-lg scale-105" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"}`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-[32px] bg-zinc-900 text-white shadow-xl relative overflow-hidden border border-white/5">
          <div className="relative z-10">
            <span className="text-[8px] font-black uppercase text-emerald-400 block mb-2 tracking-widest">Even Parity</span>
            <div className="text-2xl font-black italic flex items-baseline gap-2">
              <span className="opacity-50">{bits}</span> <span className="text-emerald-500 text-4xl">{parity}</span>
            </div>
            <p className="text-[10px] font-bold text-zinc-400 mt-4 leading-relaxed break-keep">
              전체 1의 개수를 짝수로 맞추기 위해 마지막 비트를 {parity}로 설정합니다.
            </p>
          </div>
          <Binary className="absolute bottom-[-10px] right-[-10px] w-20 h-20 opacity-5 -rotate-12" />
        </div>

        <div className="p-6 rounded-[32px] bg-zinc-900 text-white shadow-xl relative overflow-hidden border border-white/5">
          <div className="relative z-10">
            <span className="text-[8px] font-black uppercase text-indigo-400 block mb-2 tracking-widest">CRC-3 Checksum</span>
            <div className="text-2xl font-black italic flex items-baseline gap-2">
              <span className="opacity-50">{bits}</span> <span className="text-indigo-500 text-3xl">101</span>
            </div>
            <p className="text-[10px] font-bold text-zinc-400 mt-4 leading-relaxed break-keep">
              다항식 나눗셈을 통해 생성된 고유 체크섬을 덧붙여 전송합니다.
            </p>
          </div>
          <Activity className="absolute bottom-[-10px] right-[-10px] w-20 h-20 opacity-5 rotate-12" />
        </div>
      </div>
    </div>
  );
}

/* 4. Switching Simulation */
function SwitchingSimulation({ isPlaying }: { isPlaying: boolean }) {
  const [method, setMethod] = useState<"circuit" | "packet">("circuit");
  
  // Random intermediate routers for packet switching
  const routers = [
    { x: 35, y: 20 }, { x: 45, y: 60 }, { x: 55, y: 30 }, { x: 65, y: 70 }, { x: 75, y: 40 }
  ];

  return (
    <div className="w-full h-full flex flex-col gap-10">
      <div className="flex gap-4 justify-center">
        <button 
          onClick={() => setMethod("circuit")}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${method === "circuit" ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-200 dark:border-zinc-800 text-zinc-400"}`}
        >
          Circuit
        </button>
        <button 
          onClick={() => setMethod("packet")}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${method === "packet" ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-200 dark:border-zinc-800 text-zinc-400"}`}
        >
          Packet
        </button>
      </div>

      <div className="relative flex-1 min-h-[400px] flex items-center justify-between px-10">
         <div className="flex flex-col items-center gap-4 z-10">
            <div className="w-16 h-16 rounded-3xl bg-zinc-900 flex items-center justify-center text-emerald-500 shadow-2xl border border-white/5">
              <Laptop className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-black uppercase text-zinc-400">Sender</span>
         </div>

         <div className="absolute inset-0 pointer-events-none">
            <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
               {method === "circuit" ? (
                 <>
                   <motion.path 
                     d="M 15 50 C 30 50, 40 50, 50 50 C 60 50, 70 50, 85 50" 
                     fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4"
                     initial={{ pathLength: 0 }} animate={{ pathLength: isPlaying ? 1 : 0 }}
                   />
                   {isPlaying && (
                     <motion.circle r="1" fill="#10b981" animate={{ offsetDistance: ["0%", "100%"] }} style={{ offsetPath: "path('M 15 50 C 30 50, 40 50, 50 50 C 60 50, 70 50, 85 50')" }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} />
                   )}
                 </>
               ) : (
                 <>
                   {/* Router Connections */}
                   {routers.map((r, i) => (
                     <React.Fragment key={i}>
                        <line x1="15" y1="50" x2={r.x} y2={r.y} stroke="currentColor" strokeWidth="0.1" className="text-zinc-300 dark:text-zinc-700" />
                        <line x1={r.x} y1={r.y} x2="85" y2="50" stroke="currentColor" strokeWidth="0.1" className="text-zinc-300 dark:text-zinc-700" />
                     </React.Fragment>
                   ))}
                   
                   {isPlaying && [0, 1, 2, 3, 4].map(i => (
                     <motion.circle 
                       key={i} r="1" fill={["#10b981", "#6366f1", "#f59e0b", "#ec4899", "#8b5cf6"][i]}
                       animate={{ 
                         cx: [15, routers[i].x, 85],
                         cy: [50, routers[i].y, 50]
                       }}
                       transition={{ repeat: Infinity, duration: 2 + Math.random(), delay: i * 0.5, ease: "easeInOut" }}
                     />
                   ))}
                 </>
               )}
            </svg>

            {method === "packet" && routers.map((r, i) => (
              <div 
                key={i} 
                className="absolute w-8 h-8 bg-zinc-800 rounded-lg border border-zinc-700 flex items-center justify-center text-zinc-500 shadow-lg -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
              >
                <Cpu className="w-4 h-4" />
              </div>
            ))}
         </div>

         <div className="flex flex-col items-center gap-4 z-10">
            <div className="w-16 h-16 rounded-3xl bg-zinc-900 flex items-center justify-center text-indigo-500 shadow-2xl border border-white/5">
              <Laptop className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-black uppercase text-zinc-400">Receiver</span>
         </div>
      </div>

      <div className="p-8 rounded-[40px] bg-zinc-900 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
           <h4 className="text-sm font-black uppercase tracking-widest text-emerald-400 mb-2 italic">
             {method === "circuit" ? "Circuit Switching (회선 교환)" : "Packet Switching (패킷 교환)"}
           </h4>
           <p className="text-xs font-bold leading-relaxed opacity-70 break-keep">
             {method === "circuit" 
               ? "통신 시작 전 물리적인 전용 통로를 예약합니다. 고정된 대역폭을 보장하지만, 통신이 없는 동안에도 자원을 독점하여 비효율적입니다." 
               : "데이터를 잘게 쪼개어(Packet) 각각 독립적으로 전송합니다. 여러 라우터를 거치며 최적의 경로를 선택하여 이동하므로 네트워크 효율이 매우 높습니다."}
           </p>
        </div>
        <RefreshCw className="absolute bottom-[-20px] right-[-20px] w-32 h-32 opacity-5 rotate-12" />
      </div>
    </div>
  );
}

