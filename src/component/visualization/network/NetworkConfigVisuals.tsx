"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Network, Cpu, Router, HardDrive, 
  ArrowRight, Info, Zap, ShieldCheck,
  LayoutGrid, Share2, Layers, Binary,
  Laptop, Server, Printer
} from "lucide-react";

/**
 * NetworkConfigVisuals.tsx
 * 1. Topology Selector: Visualizing Star, Bus, Mesh, Ring, Tree.
 * 2. Device Hierarchy: Hub -> Switch -> Router logic.
 */

type TopologyType = "Star" | "Bus" | "Mesh" | "Ring" | "Tree";

const TOPOLOGY_DATA: Record<TopologyType, { desc: string, pros: string, cons: string }> = {
  Star: {
    desc: "중앙 장치(허브/스위치)를 중심으로 모든 노드가 포인트-투-포인트로 연결된 형태.",
    pros: "설치와 재설정이 쉽고, 하나의 노드 고장이 전체에 영향을 주지 않음.",
    cons: "중앙 장치가 고장 나면 네트워크 전체가 마비됨."
  },
  Bus: {
    desc: "하나의 중앙 통신 회선(Bus)에 여러 노드가 연결된 형태.",
    pros: "구축 비용이 저렴하고 구조가 단순함.",
    cons: "회선 한 곳이 끊기면 전체 네트워크가 중단되며, 노드 수가 많아지면 성능 저하."
  },
  Mesh: {
    desc: "모든 노드가 서로 직접 연결된 그물망 형태 (완전형/부분형).",
    pros: "장애에 매우 강하며 보안과 프라이버시가 뛰어남.",
    cons: "설치 비용이 매우 비싸고 케이블 연결이 복잡함."
  },
  Ring: {
    desc: "각 노드가 인접한 두 노드와 연결되어 고리 형태를 이룸.",
    pros: "충돌이 없고 데이터 전송이 일정함.",
    cons: "노드 하나만 고장 나도 전체 네트워크가 끊김."
  },
  Tree: {
    desc: "계층적 구조로 스타형을 확장한 형태.",
    pros: "네트워크 확장이 쉽고 관리가 계층적으로 이루어짐.",
    cons: "상위 노드 문제 발생 시 하위 노드 전체에 영향."
  }
};

export default function NetworkConfigVisuals() {
  const [view, setView] = useState<"topology" | "hierarchy">("topology");
  const [selectedTop, setSelectedTop] = useState<TopologyType>("Star");
  const [isFailing, setIsFailing] = useState(false);

  const toggleProblem = () => {
    setIsFailing(!isFailing);
  };

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-12 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      {/* Header & Toggle */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-16">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-3">
            Configuration & Topology
          </div>
          <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-4 break-keep">
            <Network className="w-8 h-8 text-emerald-500" />
            {view === "topology" ? "네트워크 접속 형태 (Topology)" : "네트워크 장비 계층 구조"}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 break-keep">
            {view === "topology" 
              ? "네트워크 노드들이 물리적으로 배치되는 다양한 방식과 장단점을 비교합니다." 
              : "L1 허브부터 L3 라우터까지, 데이터가 처리되는 계층적 구조를 시각화합니다."}
          </p>
        </div>

        <div className="flex p-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
          <button 
            onClick={() => { setView("topology"); setIsFailing(false); }}
            className={`px-6 py-3 rounded-2xl text-xs font-black uppercase transition-all ${view === "topology" ? "bg-white dark:bg-zinc-800 text-emerald-600 shadow-lg" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            Topologies
          </button>
          <button 
            onClick={() => { setView("hierarchy"); setIsFailing(false); }}
            className={`px-6 py-3 rounded-2xl text-xs font-black uppercase transition-all ${view === "hierarchy" ? "bg-white dark:bg-zinc-800 text-emerald-600 shadow-lg" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            Device Hierarchy
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === "topology" ? (
          <TopologySelector 
            key="topology" 
            selected={selectedTop} 
            onSelect={(t) => { setSelectedTop(t); setIsFailing(false); }} 
            isFailing={isFailing}
            onToggleProblem={toggleProblem}
          />
        ) : (
          <DeviceHierarchy key="hierarchy" />
        )}
      </AnimatePresence>
    </div>
  );
}

function TopologySelector({ selected, onSelect, isFailing, onToggleProblem }: { 
  selected: TopologyType, 
  onSelect: (t: TopologyType) => void,
  isFailing: boolean,
  onToggleProblem: () => void
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="grid grid-cols-1 xl:grid-cols-12 gap-12"
    >
      {/* Visual Canvas Area */}
      <div className={`xl:col-span-7 h-[400px] rounded-[48px] border-4 border-dashed relative flex items-center justify-center overflow-hidden transition-colors duration-500 ${isFailing ? "bg-rose-50/30 dark:bg-rose-950/10 border-rose-200 dark:border-rose-900" : "bg-zinc-50 dark:bg-zinc-900/40 border-zinc-100 dark:border-zinc-800"}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {selected === "Star" && <StarTopology isFailing={isFailing} />}
            {selected === "Bus" && <BusTopology isFailing={isFailing} />}
            {selected === "Mesh" && <MeshTopology isFailing={isFailing} />}
            {selected === "Ring" && <RingTopology isFailing={isFailing} />}
            {selected === "Tree" && <TreeTopology isFailing={isFailing} />}
          </motion.div>
        </AnimatePresence>

        {isFailing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-8 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-rose-500 text-white text-[10px] font-black uppercase shadow-2xl flex items-center gap-2 z-50"
          >
            <ShieldCheck className="w-4 h-4" /> Network Failure Detected
          </motion.div>
        )}
      </div>

      {/* Info & Selector Area */}
      <div className="xl:col-span-5 space-y-6">
        <div className="flex flex-wrap gap-2">
          {(["Star", "Bus", "Mesh", "Ring", "Tree"] as TopologyType[]).map((t) => (
            <button
              key={t}
              onClick={() => onSelect(t)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border-2 ${selected === t ? "bg-emerald-600 border-emerald-600 text-white shadow-lg scale-105" : "bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:border-zinc-300"}`}
            >
              {t} Type
            </button>
          ))}
        </div>

        <div className="p-8 rounded-[40px] bg-zinc-900 text-white shadow-2xl relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-black italic uppercase tracking-tighter text-emerald-400">{selected} Topology</h4>
              <button 
                onClick={onToggleProblem}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${isFailing ? "bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)]" : "bg-white/10 text-white hover:bg-white/20"}`}
              >
                {isFailing ? "문제 해결" : "문제점 확인"}
              </button>
            </div>
            <p className="text-sm font-bold text-zinc-400 leading-relaxed mb-8 break-keep">{TOPOLOGY_DATA[selected].desc}</p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
                <span className="text-[8px] font-black uppercase text-emerald-500 block mb-1">Advantages</span>
                <p className="text-[10px] font-bold opacity-80 break-keep">{TOPOLOGY_DATA[selected].pros}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
                <span className="text-[8px] font-black uppercase text-rose-500 block mb-1">Disadvantages</span>
                <p className="text-[10px] font-bold opacity-80 break-keep">{TOPOLOGY_DATA[selected].cons}</p>
              </div>
            </div>
          </div>
          <LayoutGrid className="absolute bottom-[-20px] right-[-20px] w-32 h-32 opacity-5 rotate-12" />
        </div>
      </div>
    </motion.div>
  );
}

function DeviceHierarchy() {
  const layers = [
    { name: "L1: Physical Layer", device: "Hub / Repeater", addr: "Bit Stream", icon: <Layers className="w-6 h-6" />, color: "bg-zinc-500" },
    { name: "L2: Data Link Layer", device: "Switch / Bridge", addr: "MAC Address", icon: <Binary className="w-6 h-6" />, color: "bg-blue-600" },
    { name: "L3: Network Layer", device: "Router / L3 Switch", addr: "IP Address", icon: <Router className="w-6 h-6" />, color: "bg-indigo-600" },
    { name: "Upper Layers", device: "Gateway / Firewall", addr: "Process / Protocol", icon: <ShieldCheck className="w-6 h-6" />, color: "bg-rose-600" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-12"
    >
      <div className="flex flex-col gap-4 relative">
        {layers.map((layer, i) => (
          <div key={layer.name} className="group flex items-center gap-8">
            <div className={`w-20 h-20 rounded-[28px] ${layer.color} shadow-xl flex items-center justify-center text-white z-10 shrink-0 group-hover:scale-110 transition-transform`}>
              {layer.icon}
            </div>
            
            <div className="flex-1 p-6 rounded-[32px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 group-hover:border-emerald-500/50 transition-colors">
               <div>
                  <div className="text-[10px] font-black uppercase text-zinc-400 leading-none mb-1">{layer.name}</div>
                  <div className="text-lg font-black dark:text-white italic">{layer.device}</div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700">
                    <span className="text-[8px] font-black uppercase text-zinc-400 block mb-1 italic">Addressing</span>
                    <span className="text-[10px] font-black text-emerald-600 uppercase">{layer.addr}</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-zinc-200 dark:text-zinc-800 hidden md:block" />
               </div>
            </div>
          </div>
        ))}
        {/* Connection line behind */}
        <div className="absolute left-10 top-10 bottom-10 w-1 bg-zinc-100 dark:bg-zinc-800 -z-0 translate-x-[-2px]" />
      </div>

      <div className="p-8 rounded-[48px] bg-emerald-600 text-white shadow-2xl flex items-start gap-6 relative overflow-hidden">
        <Info className="w-10 h-10 opacity-50 shrink-0" />
        <div className="space-y-2">
           <h4 className="text-sm font-black uppercase tracking-widest italic">Gateway vs Router</h4>
           <p className="text-xs font-bold leading-relaxed opacity-90 break-keep">
             **라우터**는 IP 주소를 기반으로 최적의 경로를 찾는 장치이며, **게이트웨이**는 서로 다른 통신 규약(Protocol)을 사용하는 네트워크 간의 출입구 역할을 수행합니다. 현대의 라우터는 대부분 게이트웨이 기능을 포함하고 있습니다.
           </p>
        </div>
        <Zap className="absolute bottom-[-20px] right-[-20px] w-32 h-32 opacity-10 rotate-12" />
      </div>
    </motion.div>
  );
}

/* Topology Inner Components */
function StarTopology({ isFailing }: { isFailing: boolean }) {
  const nodes = [
    { x: 50, y: 15 }, { x: 85, y: 50 }, { x: 65, y: 85 }, { x: 35, y: 85 }, { x: 15, y: 50 }
  ];
  return (
    <div className="relative w-full aspect-square max-w-[300px]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
        {nodes.map((node, i) => (
          <React.Fragment key={i}>
            <motion.line
              x1="50" y1="50" x2={node.x} y2={node.y}
              stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 1"
              className={isFailing ? "text-rose-500/20" : "text-emerald-500/40"}
            />
            {!isFailing && (
              <motion.circle
                r="1" fill="#10b981"
                animate={{ cx: ["50", `${node.x}`], cy: ["50", `${node.y}`] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.4, ease: "linear" }}
              />
            )}
          </React.Fragment>
        ))}
      </svg>
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] h-[20%] rounded-xl shadow-lg flex items-center justify-center text-white z-10 transition-colors duration-500 ${isFailing ? "bg-rose-600" : "bg-emerald-500"}`}>
        <Cpu className="w-1/2 h-1/2" />
        {isFailing && <motion.div animate={{ opacity: [0, 1, 0] }} className="absolute -top-6 text-[8px] font-black text-rose-500 uppercase">Hub Failed</motion.div>}
      </div>
      {nodes.map((node, i) => (
        <motion.div
          key={i}
          className={`absolute w-[12%] h-[12%] rounded-lg border flex items-center justify-center -translate-x-1/2 -translate-y-1/2 transition-colors ${isFailing ? "bg-zinc-100 dark:bg-zinc-900 border-zinc-200 opacity-30" : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"}`}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <Laptop className="w-1/2 h-1/2 text-zinc-400" />
        </motion.div>
      ))}
    </div>
  );
}

function BusTopology({ isFailing }: { isFailing: boolean }) {
  const nodes = [20, 40, 60, 80];
  return (
    <div className="relative w-full h-[200px] flex items-center justify-center px-10">
      <div className={`h-1 w-full rounded-full relative shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors duration-500 ${isFailing ? "bg-rose-500/30" : "bg-emerald-500"}`}>
        {isFailing && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-8 bg-white dark:bg-zinc-950 z-20 flex items-center justify-center">
             <div className="w-1 h-full bg-rose-500 rotate-12" />
          </div>
        )}
        
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
           {!isFailing && nodes.map((x, i) => (
             <motion.circle
               key={i} r="2" fill="#10b981"
               animate={{ cx: ["0%", "100%"] }}
               transition={{ repeat: Infinity, duration: 3, delay: i * 0.7, ease: "linear" }}
             />
           ))}
        </svg>

        {nodes.map((x, i) => (
          <div key={i} className="absolute h-12 w-0.5 bg-zinc-200 dark:bg-zinc-800 top-1" style={{ left: `${x}%` }}>
            <motion.div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center absolute top-12 -translate-x-1/2 transition-all ${isFailing && x > 50 ? "opacity-30 grayscale" : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 shadow-sm"}`}
            >
              <Laptop className="w-5 h-5 text-zinc-400" />
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MeshTopology({ isFailing }: { isFailing: boolean }) {
  const nodes = [
    { x: 50, y: 15 }, { x: 85, y: 40 }, { x: 75, y: 80 }, { x: 25, y: 80 }, { x: 15, y: 40 }
  ];
  return (
    <div className="relative w-full aspect-square max-w-[300px]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        {nodes.map((n1, i) => nodes.map((n2, j) => i < j && (
          <motion.line
            key={`${i}-${j}`} x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y}
            stroke="currentColor" strokeWidth="0.3" className={isFailing && i === 0 ? "text-rose-500" : "text-emerald-500"}
          />
        )))}
        {!isFailing && nodes.map((n1, i) => (
          <motion.circle
            key={i} r="0.8" fill="#10b981"
            animate={{ 
              cx: [n1.x, nodes[(i + 1) % nodes.length].x],
              cy: [n1.y, nodes[(i + 1) % nodes.length].y]
            }}
            transition={{ repeat: Infinity, duration: 2, delay: i * 0.5, ease: "linear" }}
          />
        ))}
      </svg>
      {nodes.map((node, i) => (
        <div 
          key={i} 
          className={`absolute w-[12%] h-[12%] rounded-lg shadow-md flex items-center justify-center -translate-x-1/2 -translate-y-1/2 transition-colors duration-500 ${isFailing && i === 0 ? "bg-rose-600" : "bg-emerald-500"}`} 
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <Server className="w-1/2 h-1/2 text-white" />
        </div>
      ))}
      {isFailing && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[8px] font-black text-emerald-500 uppercase bg-zinc-900/80 px-2 py-1 rounded">
          Rerouting Active
        </div>
      )}
    </div>
  );
}

function RingTopology({ isFailing }: { isFailing: boolean }) {
  const nodes = [0, 60, 120, 180, 240, 300];
  return (
    <div className="relative w-full aspect-square max-w-[300px] flex items-center justify-center">
      <div className={`w-[70%] h-[70%] rounded-full border border-dashed relative transition-colors duration-500 ${isFailing ? "border-rose-500/20" : "border-emerald-500/30"}`}>
        {!isFailing && (
          <motion.div
            animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="absolute inset-[-2px] rounded-full border-t-2 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
          />
        )}
        {nodes.map((deg, i) => {
          const rad = (deg - 90) * (Math.PI / 180);
          const x = 50 + 50 * Math.cos(rad);
          const y = 50 + 50 * Math.sin(rad);
          const nodeFailed = isFailing && i === 2;
          return (
            <div 
              key={i} 
              className={`absolute w-[20%] h-[20%] rounded-lg border flex items-center justify-center -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${nodeFailed ? "bg-rose-600 border-rose-400 scale-110 shadow-lg" : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"}`} 
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <Laptop className={`w-1/2 h-1/2 ${nodeFailed ? "text-white" : "text-zinc-400"}`} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TreeTopology({ isFailing }: { isFailing: boolean }) {
  return (
    <div className="relative w-full h-[300px] flex flex-col items-center pt-5">
      <div className={`w-10 h-10 rounded-xl shadow-lg flex items-center justify-center text-white z-10 transition-colors ${isFailing ? "bg-rose-600" : "bg-emerald-600"}`}>
        <Router className="w-5 h-5" />
      </div>
      
      <div className="w-full flex justify-center gap-[20%] mt-10 relative">
        <svg className="absolute top-[-40px] left-1/2 -translate-x-1/2 w-full h-10 pointer-events-none overflow-visible opacity-20">
           <line x1="50%" y1="0" x2="30%" y2="100%" stroke="currentColor" strokeWidth="2" className={isFailing ? "text-rose-500" : "text-zinc-500"} />
           <line x1="50%" y1="0" x2="70%" y2="100%" stroke="currentColor" strokeWidth="2" className={isFailing ? "text-rose-500" : "text-zinc-500"} />
        </svg>

        {[1, 2].map(i => (
          <div key={i} className={`flex flex-col items-center gap-10 transition-opacity ${isFailing ? "opacity-30 grayscale" : ""}`}>
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-md z-10">
              <Cpu className="w-4 h-4" />
            </div>
            
            <div className="flex gap-4 relative">
              {[1, 2].map(j => (
                <div key={j} className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center z-10">
                  <Laptop className="w-1/2 h-1/2 text-zinc-400" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
