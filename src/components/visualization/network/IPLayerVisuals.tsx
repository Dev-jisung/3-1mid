"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Network, Globe, ArrowRight, ArrowLeft,
  Search, ShieldCheck, Database, Laptop,
  Server, Cpu, Info, RefreshCw, Play,
  Settings, Binary, HardDrive, Share2
} from "lucide-react";

type IPMode = "classes" | "subnetting" | "arp" | "routing";

interface Props {
  mode: IPMode;
}

export default function IPLayerVisuals({ mode }: Props) {
  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-10 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
             <Globe className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-tighter italic">
              {mode === "classes" && "IPv4 Address Classes"}
              {mode === "subnetting" && "Subnet Mask & Segmentation"}
              {mode === "arp" && "Address Resolution Protocol (ARP)"}
              {mode === "routing" && "Gateway & Routing Logic"}
            </h3>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">L3 Network Layer Simulation</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-[32px] border-2 border-dashed border-zinc-100 dark:border-zinc-800 p-8 min-h-[500px] flex items-center justify-center overflow-hidden relative">
        {mode === "classes" && <ClassVisualizer />}
        {mode === "subnetting" && <SubnetVisualizer />}
        {mode === "arp" && <ARPSimulator />}
        {mode === "routing" && <RoutingSimulator />}
      </div>
    </div>
  );
}

/* 1. IPv4 Classes Visualizer */
function ClassVisualizer() {
  const [selectedClass, setSelectedClass] = useState<"A" | "B" | "C">("C");
  
  const classData = {
    A: { range: "1.0.0.0 ~ 126.255.255.255", netBits: 8, hostBits: 24, binary: "0" },
    B: { range: "128.0.0.0 ~ 191.255.255.255", netBits: 16, hostBits: 16, binary: "10" },
    C: { range: "192.0.0.0 ~ 223.255.255.255", netBits: 24, hostBits: 8, binary: "110" }
  };

  return (
    <div className="w-full flex flex-col gap-10 items-center">
      <div className="flex gap-4">
        {["A", "B", "C"].map((c) => (
          <button
            key={c}
            onClick={() => setSelectedClass(c as any)}
            className={`px-8 py-3 rounded-2xl text-xs font-black transition-all ${selectedClass === c ? "bg-blue-600 text-white shadow-xl scale-110" : "bg-white dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"}`}
          >
            Class {c}
          </button>
        ))}
      </div>

      <div className="w-full max-w-2xl space-y-8">
        <div className="flex flex-col gap-2">
          <div className="flex gap-1 h-16">
            <div 
              style={{ flex: classData[selectedClass].netBits }} 
              className="bg-blue-500 rounded-xl flex items-center justify-center text-white text-[10px] font-black uppercase border-2 border-white/20 shadow-lg relative overflow-hidden"
            >
               Network ID ({classData[selectedClass].netBits} bits)
               <motion.div initial={{ x: -100 }} animate={{ x: 300 }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-white/20 skew-x-12" />
            </div>
            <div 
              style={{ flex: classData[selectedClass].hostBits }} 
              className="bg-zinc-200 dark:bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 text-[10px] font-black uppercase border-2 border-zinc-300 dark:border-zinc-700 shadow-inner"
            >
               Host ID ({classData[selectedClass].hostBits} bits)
            </div>
          </div>
          <div className="flex justify-between text-[10px] font-black text-zinc-400 uppercase italic">
            <span>MSB: {classData[selectedClass].binary}</span>
            <span>Range: {classData[selectedClass].range}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-white/5">
            <span className="text-[8px] font-black uppercase text-blue-400 block mb-2">Network Capacity</span>
            <div className="text-2xl font-black italic">
              {selectedClass === "A" && "128 Networks"}
              {selectedClass === "B" && "16,384 Networks"}
              {selectedClass === "C" && "2,097,152 Networks"}
            </div>
          </div>
          <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-white/5">
            <span className="text-[8px] font-black uppercase text-emerald-400 block mb-2">Hosts per Network</span>
            <div className="text-2xl font-black italic">
              {selectedClass === "A" && "16,777,214 Hosts"}
              {selectedClass === "B" && "65,534 Hosts"}
              {selectedClass === "C" && "254 Hosts"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Subnetting Visualizer */
function SubnetVisualizer() {
  const [prefix, setPrefix] = useState(24);
  const subnetCount = Math.pow(2, prefix - 24);
  const hostsPerSubnet = Math.pow(2, 32 - prefix) - 2;

  return (
    <div className="w-full flex flex-col gap-10 items-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-between text-[10px] font-black uppercase text-zinc-400 italic">
          <span>Subnet Prefix</span>
          <span className="text-blue-500 text-lg">/{prefix}</span>
        </div>
        <input 
          type="range" min="24" max="30" value={prefix} 
          onChange={(e) => setPrefix(parseInt(e.target.value))}
          className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-[8px] font-black text-zinc-400 uppercase">
          <span>/24 (Single)</span>
          <span>/30 (64 Subnets)</span>
        </div>
      </div>

      <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 w-full max-w-4xl">
        {Array.from({ length: Math.min(subnetCount, 32) }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="aspect-square bg-blue-500 rounded-xl flex items-center justify-center text-white text-[10px] font-black shadow-lg"
          >
            S{i}
          </motion.div>
        ))}
        {subnetCount > 32 && <div className="flex items-center justify-center text-zinc-400 text-[10px] font-black">...</div>}
      </div>

      <div className="p-8 rounded-[40px] bg-zinc-900 text-white w-full max-w-xl shadow-2xl relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-2 gap-8 text-center">
          <div>
            <span className="text-[8px] font-black uppercase text-blue-400 block mb-2">Total Subnets</span>
            <div className="text-3xl font-black italic">{subnetCount}</div>
          </div>
          <div>
            <span className="text-[8px] font-black uppercase text-emerald-400 block mb-2">Available Hosts</span>
            <div className="text-3xl font-black italic">{hostsPerSubnet} <span className="text-[10px] opacity-50 not-italic">(/net)</span></div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Formula: 2^(32 - prefix) - 2</p>
        </div>
        <Settings className="absolute bottom-[-20px] right-[-20px] w-32 h-32 opacity-5 rotate-12" />
      </div>
    </div>
  );
}

/* 3. ARP Simulator */
function ARPSimulator() {
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [hasReply, setHasReply] = useState(false);

  const startARP = () => {
    setIsBroadcasting(true);
    setHasReply(false);
    setTimeout(() => {
      setIsBroadcasting(false);
      setHasReply(true);
    }, 2000);
  };

  const nodes = [
    { id: 1, x: 20, y: 30, ip: "192.168.0.1", label: "Sender" },
    { id: 2, x: 80, y: 20, ip: "192.168.0.5", label: "Target" },
    { id: 3, x: 80, y: 50, ip: "192.168.0.7", label: "Node A" },
    { id: 4, x: 80, y: 80, ip: "192.168.0.9", label: "Node B" },
  ];

  return (
    <div className="w-full flex flex-col gap-10 items-center">
      <button
        onClick={startARP}
        disabled={isBroadcasting}
        className={`px-10 py-4 rounded-2xl bg-blue-600 text-white font-black uppercase text-xs shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-3`}
      >
        <Search className="w-5 h-5" /> Start ARP Request
      </button>

      <div className="relative w-full h-[400px]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.map(n => n.id !== 1 && (
            <line key={n.id} x1="20" y1="30" x2={n.x} y2={n.y} stroke="currentColor" strokeWidth="0.2" className="text-zinc-200 dark:text-zinc-800" strokeDasharray="2 2" />
          ))}

          {/* Broadcast Animation */}
          {isBroadcasting && nodes.map(n => n.id !== 1 && (
            <motion.circle
              key={`req-${n.id}`}
              r="2" fill="#3b82f6"
              animate={{ cx: [20, n.x], cy: [30, n.y], opacity: [1, 0] }}
              transition={{ repeat: 3, duration: 1, ease: "easeOut" }}
            />
          ))}

          {/* Reply Animation */}
          {hasReply && (
            <motion.circle
              r="2" fill="#10b981"
              animate={{ cx: [80, 20], cy: [20, 30], scale: [1, 1.5, 1] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            />
          )}
        </svg>

        {nodes.map(n => (
          <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-xl ${n.id === 1 ? "bg-blue-600 text-white" : n.id === 2 && hasReply ? "bg-emerald-500 text-white ring-4 ring-emerald-500/30" : "bg-white dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"}`}>
               {n.id === 1 ? <Search className="w-6 h-6" /> : <Laptop className="w-6 h-6" />}
               {n.id === 2 && hasReply && <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[8px] font-black border-2 border-white italic">!</div>}
            </div>
            <div className="text-center">
               <span className="text-[8px] font-black uppercase text-zinc-400 block">{n.label}</span>
               <span className="text-[10px] font-bold text-zinc-500">{n.ip}</span>
            </div>
          </div>
        ))}

        <AnimatePresence>
          {isBroadcasting && (
            <motion.div 
              initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1.2 }} exit={{ opacity: 0 }}
              className="absolute left-[20%] top-[30%] -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-2 border-blue-500 rounded-full animate-ping pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>

      <div className="bg-zinc-900 rounded-3xl p-6 text-white w-full max-w-lg border border-white/5 relative overflow-hidden">
        <div className="flex items-center gap-3 mb-2">
           <Info className="w-5 h-5 text-blue-500" />
           <span className="text-sm font-black italic uppercase tracking-tighter">Process: {isBroadcasting ? "Broadcasting Request" : hasReply ? "Unicast Reply Received" : "Idle"}</span>
        </div>
        <p className="text-[10px] font-bold text-zinc-400 leading-relaxed break-keep">
          {isBroadcasting ? "노드 1이 네트워크 전체에 192.168.0.5의 MAC 주소를 묻는 ARP Request를 뿌립니다." : hasReply ? "해당 IP를 가진 타겟 노드만이 자신의 MAC 주소를 담아 1:1로 응답(Reply)합니다." : "ARP는 논리적 주소(IP)를 물리적 주소(MAC)로 변환하는 프로토콜입니다."}
        </p>
      </div>
    </div>
  );
}

/* 4. Routing Simulator */
function RoutingSimulator() {
  const [isSending, setIsSending] = useState(false);

  return (
    <div className="w-full flex flex-col gap-10 items-center justify-center">
      <div className="flex items-center gap-10 w-full max-w-4xl">
        {/* Network A */}
        <div className="flex flex-col items-center gap-6 p-8 rounded-[40px] bg-zinc-100 dark:bg-zinc-800/50 border-2 border-dashed border-zinc-200 dark:border-zinc-700 relative">
           <span className="absolute top-4 left-6 text-[10px] font-black uppercase text-zinc-400 tracking-widest italic">Network A (192.168.1.x)</span>
           <div className="w-16 h-16 rounded-3xl bg-blue-600 flex items-center justify-center text-white shadow-2xl">
              <Laptop className="w-8 h-8" />
           </div>
           <div className="text-center">
              <span className="text-[8px] font-black uppercase text-zinc-500 block">Source</span>
              <span className="text-[10px] font-bold text-zinc-400">192.168.1.10</span>
           </div>
        </div>

        {/* Router / Gateway */}
        <div className="flex-1 flex flex-col items-center relative">
           <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center text-white shadow-2xl border-4 border-indigo-500 z-10 relative group">
              <Network className="w-10 h-10 group-hover:rotate-180 transition-transform duration-1000" />
              <div className="absolute -bottom-8 text-[10px] font-black uppercase text-indigo-500 tracking-tighter italic">Router (Gateway)</div>
           </div>
           
           {/* Packet Animation */}
           <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
              <motion.line x1="0" y1="50%" x2="100%" y2="50%" stroke="#4f46e5" strokeWidth="2" strokeDasharray="5 5" animate={{ strokeDashoffset: [0, -20] }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />
              {isSending && (
                <motion.rect
                  width="20" height="12" rx="2" fill="#10b981"
                  animate={{ x: ["-10%", "110%"] }}
                  transition={{ duration: 3, ease: "easeInOut" }}
                  onAnimationComplete={() => setIsSending(false)}
                />
              )}
           </svg>
        </div>

        {/* Network B */}
        <div className="flex flex-col items-center gap-6 p-8 rounded-[40px] bg-zinc-100 dark:bg-zinc-800/50 border-2 border-dashed border-zinc-200 dark:border-zinc-700 relative">
           <span className="absolute top-4 left-6 text-[10px] font-black uppercase text-zinc-400 tracking-widest italic">Network B (10.0.0.x)</span>
           <div className="w-16 h-16 rounded-3xl bg-rose-600 flex items-center justify-center text-white shadow-2xl">
              <Server className="w-8 h-8" />
           </div>
           <div className="text-center">
              <span className="text-[8px] font-black uppercase text-zinc-500 block">Destination</span>
              <span className="text-[10px] font-bold text-zinc-400">10.0.0.50</span>
           </div>
        </div>
      </div>

      <button 
        onClick={() => setIsSending(true)}
        className="px-8 py-3 rounded-2xl bg-indigo-600 text-white font-black uppercase text-xs shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
      >
        <Play className="w-4 h-4" /> Send Packet across Gateway
      </button>

      <div className="p-8 rounded-[40px] bg-zinc-900 text-white w-full max-w-2xl shadow-2xl border border-white/5 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-2 gap-8">
           <div className="space-y-2">
              <span className="text-[8px] font-black uppercase text-indigo-500 block mb-1">Routing Table Reference</span>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10 font-mono text-[10px]">
                 <div className="text-emerald-400">Dest: 10.0.0.0/24</div>
                 <div className="opacity-50">via eth1 (Gateway)</div>
              </div>
           </div>
           <div className="flex items-center">
              <p className="text-[10px] font-bold text-zinc-400 leading-relaxed break-keep">
                다른 대역의 네트워크로 데이터를 보낼 때, 라우터는 **라우팅 테이블**을 참조하여 패킷이 나갈 게이트웨이(관문)를 결정합니다.
              </p>
           </div>
        </div>
        <Share2 className="absolute bottom-[-20px] right-[-20px] w-32 h-32 opacity-5 rotate-12" />
      </div>
    </div>
  );
}
