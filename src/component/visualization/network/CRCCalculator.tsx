// path: src/components/visualization/network/CRCCalculator.tsx
"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * CRC(Cyclic Redundancy Check) 인터랙티브 계산기
 * - 메시지와 생성 다항식을 입력받아 XOR 나눗셈 과정을 단계별로 시각화
 * - GF(2) 나눗셈의 원리를 직관적으로 이해할 수 있음
 */

/** XOR 나눗셈 한 단계의 상태 */
interface CRCStep {
  /** 현재 피제수(dividend) 비트열 */
  dividend: string;
  /** 현재 단계에서 XOR 연산에 사용된 제수 또는 0 */
  divisorUsed: string;
  /** XOR 결과 */
  result: string;
  /** 설명 */
  description: string;
}

/** CRC XOR 나눗셈 전체 과정 계산 */
function computeCRC(message: string, generator: string): { steps: CRCStep[]; remainder: string; encoded: string } {
  const genLen = generator.length;
  const paddedMessage = message + "0".repeat(genLen - 1);
  const steps: CRCStep[] = [];

  let dividend = paddedMessage.split("");

  for (let i = 0; i <= paddedMessage.length - genLen; i++) {
    const chunk = dividend.slice(i, i + genLen).join("");

    if (chunk[0] === "1") {
      // MSB가 1이면 XOR 수행
      const result: string[] = [];
      for (let j = 0; j < genLen; j++) {
        result.push(chunk[j] === generator[j] ? "0" : "1");
      }
      // 결과를 dividend에 반영
      for (let j = 0; j < genLen; j++) {
        dividend[i + j] = result[j];
      }
      steps.push({
        dividend: paddedMessage.substring(0, i) + chunk,
        divisorUsed: generator,
        result: result.join(""),
        description: `위치 ${i}: MSB=1 → XOR 수행`,
      });
    } else {
      steps.push({
        dividend: paddedMessage.substring(0, i) + chunk,
        divisorUsed: "0".repeat(genLen),
        result: chunk,
        description: `위치 ${i}: MSB=0 → XOR 생략 (내림)`,
      });
    }
  }

  const remainder = dividend.slice(-(genLen - 1)).join("");
  const encoded = message + remainder;

  return { steps, remainder, encoded };
}

/** 프리셋 다항식 목록 */
const PRESETS = [
  { name: "CRC-3 예제", gen: "1011", desc: "교과서 기본 예제용" },
  { name: "CRC-4 (ITU)", gen: "10011", desc: "ITU-T G.704" },
  { name: "CRC-8", gen: "100000111", desc: "ATM 헤더 검증" },
];

export default function CRCCalculator() {
  const [message, setMessage] = useState("1101011011");
  const [generator, setGenerator] = useState("10011");
  const [currentStep, setCurrentStep] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const bits = message.replace(/[^01]/g, "");
  const gen = generator.replace(/[^01]/g, "");

  const result = useMemo(() => {
    if (bits.length < 2 || gen.length < 2) return null;
    return computeCRC(bits, gen);
  }, [bits, gen]);

  const maxStep = result ? result.steps.length - 1 : 0;

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            CRC 다항식 나눗셈 시뮬레이터
          </h3>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* 입력 영역 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              메시지 (이진수)
            </label>
            <input
              type="text"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value.replace(/[^01]/g, "").slice(0, 20));
                setCurrentStep(0);
              }}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              placeholder="예: 1101011011"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              생성 다항식 (이진수)
            </label>
            <input
              type="text"
              value={generator}
              onChange={(e) => {
                setGenerator(e.target.value.replace(/[^01]/g, "").slice(0, 16));
                setCurrentStep(0);
              }}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              placeholder="예: 10011"
            />
          </div>
        </div>

        {/* 프리셋 */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => {
                setGenerator(p.gen);
                setCurrentStep(0);
              }}
              className="px-3 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400 transition-colors"
            >
              {p.name} ({p.gen})
            </button>
          ))}
        </div>

        {result && (
          <>
            {/* 결과 요약 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="px-4 py-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
                <div className="text-[10px] font-medium text-blue-500 dark:text-blue-400 mb-1">패딩된 메시지</div>
                <div className="font-mono text-sm text-blue-800 dark:text-blue-200 break-all">
                  {bits}<span className="text-blue-400 dark:text-blue-600">{"0".repeat(gen.length - 1)}</span>
                </div>
              </div>
              <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                <div className="text-[10px] font-medium text-emerald-500 dark:text-emerald-400 mb-1">나머지 (CRC)</div>
                <div className="font-mono text-sm font-bold text-emerald-800 dark:text-emerald-200">{result.remainder}</div>
              </div>
              <div className="px-4 py-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
                <div className="text-[10px] font-medium text-purple-500 dark:text-purple-400 mb-1">전송 데이터</div>
                <div className="font-mono text-sm text-purple-800 dark:text-purple-200 break-all">
                  {bits}<span className="font-bold text-purple-600 dark:text-purple-300">{result.remainder}</span>
                </div>
              </div>
            </div>

            {/* 단계별 제어 */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                ◀ 이전
              </button>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                Step {currentStep + 1} / {maxStep + 1}
              </div>
              <button
                onClick={() => setCurrentStep(Math.min(maxStep, currentStep + 1))}
                disabled={currentStep === maxStep}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                다음 ▶
              </button>
              <div className="flex-1" />
              <button
                onClick={() => setShowAllSteps(!showAllSteps)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                {showAllSteps ? "단계별" : "전체 보기"}
              </button>
            </div>

            {/* XOR 연산 시각화 */}
            <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-4 overflow-x-auto">
              <AnimatePresence mode="wait">
                {showAllSteps ? (
                  <motion.div
                    key="all"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    {result.steps.map((step, idx) => (
                      <StepDisplay key={idx} step={step} index={idx} />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <StepDisplay step={result.steps[currentStep]} index={currentStep} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** 단일 XOR 단계 표시 컴포넌트 */
function StepDisplay({ step, index }: { step: CRCStep; index: number }) {
  const isXOR = step.divisorUsed !== "0".repeat(step.divisorUsed.length);
  return (
    <div className="space-y-1">
      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${isXOR ? "bg-emerald-500" : "bg-zinc-400"}`} />
          Step {index + 1}: {step.description}
        </span>
      </div>
      <div className="font-mono text-sm space-y-0.5 pl-3">
        <div className="text-zinc-700 dark:text-zinc-300 tracking-widest">{step.dividend}</div>
        {isXOR && (
          <>
            <div className="text-red-500 dark:text-red-400 tracking-widest">
              {" ".repeat(0)}{step.divisorUsed} <span className="text-[10px] text-zinc-400">← XOR</span>
            </div>
            <div className="border-t border-zinc-300 dark:border-zinc-700 w-fit">
              <span className="text-emerald-600 dark:text-emerald-400 tracking-widest">{step.result}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
