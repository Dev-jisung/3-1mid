"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Layers, Database, ArrowDown, ArrowUp, 
  ShieldCheck, Globe, Cpu, Terminal,
  Box, Share2, Play, RotateCcw, Info
} from "lucide-react";

type OSILayer = {
  level: number;
  name: string;
  pdu: string;
  desc: string;
  color: string;
  devices: string[];
};

const OSI_LAYERS: OSILayer[] = [
  { level: 7, name: "Application", pdu: "Data", desc: "사용자 인터페이스, HTTP, FTP, SMTP", color: "bg-rose-500", devices: ["PC", "Server"] },
  { level: 6, name: "Presentation", pdu: "Data", desc: "데이터 압축, 암호화, 형식 변환", color: "bg-orange-500", devices: ["PC"] },
  { level: 5, name: "Session", pdu: "Data", desc: "통신 세션 구성 및 동기화", color: "bg-amber-500", devices: ["PC"] },
  { level: 4, name: "Transport", pdu: "Segment", desc: "프로세스 간 신뢰성 있는 통신 (TCP/UDP)", color: "bg-emerald-500", devices: ["L4 Switch"] },
  { level: 3, name: "Network", pdu: "Packet", desc: "논리적 주소(IP) 기반 경로 제어 (Routing)", color: "bg-blue-500", devices: ["Router", "L3 Switch"] },
  { level: 2, name: "Data Link", pdu: "Frame", desc: "물리적 주소(MAC) 기반 인접 노드 간 통신", color: "bg-indigo-500", devices: ["Switch", "Bridge", "NIC"] },
  { level: 1, name: "Physical", pdu: "Bit", desc: "전기적, 기계적 데이터 전송", color: "bg-violet-500", devices: ["Hub", "Repeater", "Cable"] },
];

interface Props {
  mode: "stack" | "encapsulation" | "addressing";
}

export default function OSIModelVisuals({ mode }: Props) {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="my-10 rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 md:p-10 shadow-2xl overflow-hidden max-w-[1280px] mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
             <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-tighter italic">
              {mode === "stack" && "OSI 7-Layer Stack"}
              {mode === "encapsulation" && "Encapsulation & Decapsulation"}
              {mode === "addressing" && "PDU Structure & Addressing"}
            </h3>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Protocol Reference Model</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-[32px] border-2 border-dashed border-zinc-100 dark:border-zinc-800 p-8 min-h-[500px] flex items-center justify-center overflow-hidden relative">
        {mode === "stack" && <LayerStack />}
        {mode === "encapsulation" && <EncapsulationFlow />}
        {mode === "addressing" && <AddressingSim />}
      </div>
    </div>
  );
}

/* 1. Layer Stack Visualizer */
function LayerStack() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="w-full flex flex-col md:flex-row gap-12 items-center justify-center">
      <div className="flex flex-col-reverse gap-2 w-full max-w-sm">
        {OSI_LAYERS.map((layer) => (
          <motion.button
            key={layer.level}
            whileHover={{ scale: 1.02, x: 5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelected(layer.level)}
            className={`relative group px-6 py-4 rounded-xl text-white font-black flex items-center justify-between shadow-lg transition-all ${layer.color} ${selected === layer.level ? "ring-4 ring-indigo-500 ring-offset-4 dark:ring-offset-zinc-950 scale-105" : "opacity-80"}`}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl opacity-30 italic">L{layer.level}</span>
              <span className="uppercase tracking-tighter">{layer.name}</span>
            </div>
            <span className="text-[8px] font-black bg-white/20 px-2 py-1 rounded uppercase">{layer.pdu}</span>
          </motion.button>
        ))}
      </div>

      <div className="flex-1 w-full max-w-md h-[450px] bg-zinc-900 rounded-[32px] p-8 text-white relative shadow-2xl overflow-hidden border border-white/5">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative z-10 h-full flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                 <h4 className="text-3xl font-black italic tracking-tighter text-indigo-400">Layer {selected}</h4>
                 <div className={`w-3 h-3 rounded-full ${OSI_LAYERS.find(l => l.level === selected)?.color}`} />
              </div>
              
              <h5 className="text-xl font-black mb-4 uppercase">{OSI_LAYERS.find(l => l.level === selected)?.name}</h5>
              <p className="text-sm font-bold text-zinc-400 leading-relaxed mb-8 break-keep">
                {OSI_LAYERS.find(l => l.level === selected)?.desc}
              </p>

              <div className="mt-auto space-y-4">
                <div>
                   <span className="text-[8px] font-black uppercase text-indigo-500 block mb-2">Protocol Data Unit</span>
                   <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10 font-black italic">
                      {OSI_LAYERS.find(l => l.level === selected)?.pdu}
                   </div>
                </div>
                <div>
                   <span className="text-[8px] font-black uppercase text-rose-500 block mb-2">Key Devices</span>
                   <div className="flex gap-2 flex-wrap">
                      {OSI_LAYERS.find(l => l.level === selected)?.devices.map(d => (
                        <span key={d} className="bg-white/5 px-3 py-1 rounded-lg text-[10px] font-bold border border-white/10">{d}</span>
                      ))}
                   </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
              <Info className="w-16 h-16 mb-4" />
              <p className="text-sm font-black uppercase tracking-widest">Select a layer to view details</p>
            </div>
          )}
        </AnimatePresence>
        <Terminal className="absolute bottom-[-20px] right-[-20px] w-40 h-40 opacity-5 rotate-12" />
      </div>
    </div>
  );
}

/* 2. Encapsulation Animation */
function EncapsulationFlow() {
  const [step, setStep] = useState(7);
  const [isReverse, setIsReverse] = useState(false);

  const next = () => {
    if (isReverse) {
      if (step < 7) setStep(s => s + 1);
      else setIsReverse(false);
    } else {
      if (step > 1) setStep(s => s - 1);
      else setIsReverse(true);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-10">
      <div className="flex gap-4">
        <button 
          onClick={() => { setStep(7); setIsReverse(false); }}
          className="p-3 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-400"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
        <button 
          onClick={next}
          className="px-8 py-3 rounded-2xl bg-indigo-600 text-white font-black uppercase text-[10px] shadow-lg flex items-center gap-2"
        >
          {isReverse ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
          {isReverse ? "Decapsulate Step" : "Encapsulate Step"} (L{step})
        </button>
      </div>

      <div className="relative w-full max-w-xl flex flex-col items-center">
        {/* Layer Stack Indicators */}
        <div className="absolute left-[-60px] top-0 bottom-0 flex flex-col justify-between py-4">
          {[7,6,5,4,3,2,1].map(l => (
            <div key={l} className={`text-[10px] font-black transition-colors ${step === l ? "text-indigo-500 scale-125" : "text-zinc-300"}`}>L{l}</div>
          ))}
        </div>

        {/* The Data Block */}
        <div className="flex flex-col gap-2 items-center min-h-[300px] justify-center">
           <motion.div 
             layout
             className="flex items-center gap-1"
           >
              {/* Headers added as we go down */}
              {[1, 2, 3, 4, 5, 6].map(l => (
                <AnimatePresence key={l}>
                  {step <= l && (
                    <motion.div
                      initial={{ opacity: 0, x: -20, scale: 0.5 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0, rotate: 10 }}
                      className={`h-12 w-12 rounded-lg flex items-center justify-center text-[10px] font-black text-white ${OSI_LAYERS.find(lay => lay.level === l)?.color} shadow-lg`}
                    >
                      H{l}
                    </motion.div>
                  )}
                </AnimatePresence>
              ))}

              {/* Payload */}
              <motion.div 
                className="h-16 w-32 bg-zinc-900 border-2 border-indigo-500 rounded-xl flex items-center justify-center text-white font-black shadow-2xl relative"
              >
                <Database className="w-6 h-6 mr-2 opacity-50 text-indigo-400" />
                DATA
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    className="absolute right-[-40px] h-12 w-8 bg-zinc-400 rounded-lg flex items-center justify-center text-[8px] font-black text-white"
                  >
                    FCS
                  </motion.div>
                )}
              </motion.div>
           </motion.div>

           <div className="mt-10 text-center">
              <h4 className="text-xl font-black uppercase text-zinc-900 dark:text-zinc-100 tracking-tighter italic">
                {step === 7 ? "Application Data" : `L${step} ${OSI_LAYERS.find(l => l.level === step)?.pdu}`}
              </h4>
              <p className="text-[10px] font-bold text-zinc-400 mt-2">
                {isReverse ? "수신 측: 헤더를 제거하며 상위 계층으로 전달" : "송신 측: 각 계층의 제어 정보를 헤더(Header)로 추가"}
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}

/* 3. Addressing & PDU Simulation */
function AddressingSim() {
  const [view, setView] = useState<"l2" | "l3">("l2");

  return (
    <div className="w-full flex flex-col gap-10 items-center">
      <div className="flex p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700">
        <button 
          onClick={() => setView("l2")}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${view === "l2" ? "bg-white dark:bg-zinc-700 text-indigo-600 shadow-md" : "text-zinc-400"}`}
        >
          L2 Frame
        </button>
        <button 
          onClick={() => setView("l3")}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${view === "l3" ? "bg-white dark:bg-zinc-700 text-indigo-600 shadow-md" : "text-zinc-400"}`}
        >
          L3 Packet
        </button>
      </div>

      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {view === "l2" ? (
            <motion.div
              key="l2"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex gap-1 h-20 items-stretch">
                <div className="flex-1 bg-indigo-500 rounded-xl p-3 flex flex-col justify-between text-white border border-white/20">
                  <span className="text-[8px] font-black uppercase opacity-50">Header (MAC)</span>
                  <span className="text-[10px] font-bold italic truncate">00:0A:95:9D:68:16</span>
                </div>
                <div className="flex-[3] bg-zinc-900 rounded-xl p-3 flex items-center justify-center text-white border border-indigo-500/50">
                  <span className="text-xs font-black tracking-widest uppercase">Payload (Data)</span>
                </div>
                <div className="flex-1 bg-rose-500 rounded-xl p-3 flex flex-col justify-between text-white border border-white/20">
                  <span className="text-[8px] font-black uppercase opacity-50">Trailer (FCS)</span>
                  <span className="text-[10px] font-bold italic">CRC Check</span>
                </div>
              </div>
              <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-white/5">
                <h5 className="text-sm font-black text-indigo-400 mb-2 italic">Data Link Layer (L2) - Ethernet Frame</h5>
                <p className="text-[10px] font-bold text-zinc-400 leading-relaxed break-keep">
                  물리적인 MAC 주소를 사용하여 인접한 장비 간에 데이터를 전달합니다. 유일하게 데이터 뒤에 Trailer(FCS)가 붙어 전송 중 오류 발생 여부를 확인합니다.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="l3"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex gap-1 h-20 items-stretch">
                <div className="flex-1 bg-blue-500 rounded-xl p-3 flex flex-col justify-between text-white border border-white/20">
                  <span className="text-[8px] font-black uppercase opacity-50">Header (IP)</span>
                  <span className="text-[10px] font-bold italic">192.168.0.1</span>
                </div>
                <div className="flex-[4] bg-zinc-900 rounded-xl p-3 flex items-center justify-center text-white border border-blue-500/50">
                  <span className="text-xs font-black tracking-widest uppercase">Payload (Segment)</span>
                </div>
              </div>
              <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-white/5">
                <h5 className="text-sm font-black text-blue-400 mb-2 italic">Network Layer (L3) - IP Packet</h5>
                <p className="text-[10px] font-bold text-zinc-400 leading-relaxed break-keep">
                  논리적인 IP 주소를 사용하여 목적지까지의 최적의 경로(Routing)를 결정합니다. 라우터를 거칠 때마다 L2 헤더는 새로 입혀지지만 L3 헤더(IP)는 목적지까지 유지됩니다.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
