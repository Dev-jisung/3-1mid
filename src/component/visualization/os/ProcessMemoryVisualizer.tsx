"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Square, ArrowUp, ArrowDown, Database, 
  Layers, Lock, Codesandbox, Plus, Minus, Info
} from "lucide-react";

/**
 * 프로세스 메모리 구조 시각화 (ProcessMemoryVisualizer)
 * - Stack, Heap, Data, Code 영역 시각화
 * - Stack(High -> Low) vs Heap(Low -> High) 성장 방향 시각화
 * - 동적 항목 추가/삭제 시뮬레이션
 */

interface MemorySection {
  name: string;
  desc: string;
  items: string[];
  color: string;
  direction?: "up" | "down";
}

export default function ProcessMemoryVisualizer() {
  const [stackItems, setStackItems] = useState(["Local Vars", "Return Addr"]);
  const [heapItems, setHeapItems] = useState(["Object (size: 4b)"]);

  const sections = [
    { name: "Stack", desc: "지역 변수, 매개변수, 반환 주소 저장. 높은 주소에서 낮은 주소로 확장.", color: "bg-rose-500", border: "border-rose-200 dark:border-rose-900", items: stackItems, direction: "down" },
    { name: "Heap", desc: "동적 메모리 할당 공간. 낮은 주소에서 높은 주소로 확장.", color: "bg-blue-500", border: "border-blue-200 dark:border-blue-900", items: heapItems, direction: "up" },
    { name: "Data", desc: "전역 변수, 정적 변수 저장 (BSS/Data 영역).", color: "bg-emerald-500", border: "border-emerald-200 dark:border-emerald-900", items: ["Global: g_count", "Static: s_count"] },
    { name: "Code", desc: "실행할 컴파일된 기계어 코드 저장 (Read-only).", color: "bg-zinc-700", border: "border-zinc-800", items: ["main()", "process_start()"] }
  ];

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-lg">
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">프로세스 주소 공간 (Process Memory Layout)</h3>
            <p className="text-[10px] text-zinc-500 font-medium">Virtual Address Space & Memory Fragmentation</p>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Virtual Memory Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">
            <span>High Address (0xFFFFFFFF)</span>
            <Lock className="w-3 h-3" />
          </div>

          <div className="flex flex-col gap-1 border-2 border-dashed border-zinc-200 dark:border-zinc-800 p-2 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/30">
            {/* Stack Section */}
            <div className="relative group">
              <div className="p-4 rounded-xl border-2 border-rose-200 dark:border-rose-900 bg-rose-50/30 dark:bg-rose-900/10 min-h-[100px] flex flex-col gap-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-tighter">Stack Section</span>
                  <div className="flex gap-1">
                    <button onClick={() => setStackItems([...stackItems, `Frame ${stackItems.length + 1}`])} className="p-1 rounded bg-rose-100 dark:bg-rose-900 text-rose-600 hover:bg-rose-200"><Plus className="w-3 h-3" /></button>
                    <button onClick={() => setStackItems(stackItems.slice(0, -1))} className="p-1 rounded bg-rose-100 dark:bg-rose-900 text-rose-600 hover:bg-rose-200"><Minus className="w-3 h-3" /></button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {stackItems.map((item, i) => (
                    <motion.div
                      key={item}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="p-2 rounded-lg bg-rose-500 text-white text-[10px] font-bold text-center shadow-sm"
                    >
                      {item}
                    </motion.div>
                  )).reverse()}
                </AnimatePresence>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
                   <ArrowDown className="w-4 h-4 text-rose-400 animate-bounce" />
                   <span className="text-[8px] font-bold text-rose-400 uppercase">Growth</span>
                </div>
              </div>
            </div>

            {/* Gap */}
            <div className="h-16 flex items-center justify-center">
              <span className="text-[9px] text-zinc-300 dark:text-zinc-700 font-mono tracking-widest uppercase italic">Unallocated Space</span>
            </div>

            {/* Heap Section */}
            <div className="relative group">
              <div className="p-4 rounded-xl border-2 border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-900/10 min-h-[100px] flex flex-col-reverse gap-2">
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-tighter">Heap Section</span>
                  <div className="flex gap-1">
                    <button onClick={() => setHeapItems([...heapItems, `Alloc (id: ${Math.random().toString(36).substr(2, 4)})`])} className="p-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-600 hover:bg-blue-200"><Plus className="w-3 h-3" /></button>
                    <button onClick={() => setHeapItems(heapItems.slice(0, -1))} className="p-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-600 hover:bg-blue-200"><Minus className="w-3 h-3" /></button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {heapItems.map((item, i) => (
                    <motion.div
                      key={item}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="p-2 rounded-lg bg-blue-500 text-white text-[10px] font-bold text-center shadow-sm"
                    >
                      {item}
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
                   <span className="text-[8px] font-bold text-blue-400 uppercase">Growth</span>
                   <ArrowUp className="w-4 h-4 text-blue-400 animate-bounce" />
                </div>
              </div>
            </div>

            {/* Data Section */}
            <div className="p-4 rounded-xl border-2 border-emerald-200 dark:border-emerald-900 bg-emerald-50/30 dark:bg-emerald-900/10 h-16 flex flex-col justify-center">
               <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 mb-1 uppercase tracking-tighter">Data (Gv, Sv)</span>
               <div className="flex gap-2">
                  <div className="bg-emerald-500 h-2 flex-1 rounded-sm" />
                  <div className="bg-emerald-500 h-2 w-4 rounded-sm" />
               </div>
            </div>

            {/* Code Section */}
            <div className="p-4 rounded-xl border-2 border-zinc-700 bg-zinc-800 h-16 flex flex-col justify-center">
               <span className="text-xs font-black text-zinc-400 mb-1 uppercase tracking-tighter flex items-center gap-1"><Lock className="w-3 h-3" /> Text / Code</span>
               <div className="bg-zinc-600 h-2 w-full rounded-sm opacity-50" />
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">
            <span>Low Address (0x00000000)</span>
            <Database className="w-3 h-3" />
          </div>
        </div>

        {/* Explain Column */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900 text-white border border-zinc-800 shadow-2xl">
            <h4 className="text-sm font-black mb-4 flex items-center gap-2">
               <Codesandbox className="w-4 h-4 text-emerald-400" /> 핵심 포인트
            </h4>
            <div className="space-y-4">
              <div className="flex gap-4">
                 <div className="w-1 h-auto bg-rose-500" />
                 <div>
                    <div className="text-[10px] font-black uppercase text-rose-400 mb-1">Stack (LIFO)</div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">함수가 호출될 때마다 <b>스택 프레임</b>이 생성됩니다. 높은 주소에서 낮은 주소로 내려가기 때문에 힙과 만날 수 있으며, 이를 <b>Stack Overflow</b>라고 합니다.</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 <div className="w-1 h-auto bg-blue-500" />
                 <div>
                    <div className="text-[10px] font-black uppercase text-blue-400 mb-1">Heap (Dynamic)</div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">프로그래머가 런타임에 직접 할당(new, malloc)하는 공간입니다. 낮은 주소에서 높은 주소로 올라가며, 해제를 잊으면 <b>Memory Leak</b>이 발생합니다.</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 <div className="w-1 h-auto bg-zinc-600" />
                 <div>
                    <div className="text-[10px] font-black uppercase text-zinc-400 mb-1">Fixed Regions</div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">Data와 Code 영역은 프로세스 실행 시 크기가 결정된 <b>고정 영역</b>입니다. Code 영역은 쓰기 권한이 없어 보호됩니다.</p>
                 </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
             <div className="flex items-center gap-2 mb-3">
                <Info className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Tip: Virtual Address</span>
             </div>
             <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
               이 구조는 물리적인 RAM이 아니라 운영체제가 관리하는 <b>가상 메모리 주소(Virtual Address Space)</b> 기준입니다. 
               각 프로세스는 자신이 메모리를 통째로 사용한다고 믿는 독자적인 주소 체계를 가집니다.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
