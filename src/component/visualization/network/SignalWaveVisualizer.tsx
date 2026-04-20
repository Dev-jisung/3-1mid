// path: src/components/visualization/network/SignalWaveVisualizer.tsx
"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * 신호 파형 시각화 컴포넌트
 * - NRZ-L, NRZI, Manchester, Differential Manchester 인코딩을 시각적으로 비교
 * - 사용자가 비트열을 입력하면 실시간으로 파형 생성
 * - 다크 모드 완벽 지원
 */

/** 인코딩 방식 타입 */
type EncodingType = "NRZ-L" | "NRZI" | "Manchester" | "Differential Manchester";

/** 인코딩 방식별 색상 */
const ENCODING_COLORS: Record<EncodingType, { light: string; dark: string; bg: string }> = {
  "NRZ-L": { light: "#3b82f6", dark: "#60a5fa", bg: "rgba(59,130,246,0.1)" },
  "NRZI": { light: "#8b5cf6", dark: "#a78bfa", bg: "rgba(139,92,246,0.1)" },
  "Manchester": { light: "#10b981", dark: "#34d399", bg: "rgba(16,185,129,0.1)" },
  "Differential Manchester": { light: "#f59e0b", dark: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
};

/** 인코딩 방식별 간단 설명 */
const ENCODING_DESC: Record<EncodingType, string> = {
  "NRZ-L": "0은 고전압(+V), 1은 저전압(-V)으로 표현. 동기화 문제 발생 가능.",
  "NRZI": "1이면 전압 레벨 반전(transition), 0이면 이전 레벨 유지.",
  "Manchester": "0은 고→저 전이, 1은 저→고 전이. 매 비트 중앙에서 전이 발생 (IEEE 802.3).",
  "Differential Manchester": "매 비트 중앙에서 항상 전이. 비트 시작 시 전이 여부로 0/1 판별.",
};

/** NRZ-L 인코딩: 0 → +1 (고전압), 1 → -1 (저전압) */
function encodeNRZL(bits: number[]): number[] {
  return bits.map((b) => (b === 0 ? 1 : -1));
}

/** NRZI 인코딩: 1이면 반전, 0이면 유지 */
function encodeNRZI(bits: number[]): number[] {
  const result: number[] = [];
  let level = 1; // 초기 레벨: 고전압
  for (const b of bits) {
    if (b === 1) level = -level; // 반전
    result.push(level);
  }
  return result;
}

/** Manchester 인코딩: 비트당 2개의 샘플 (전반부, 후반부) */
function encodeManchester(bits: number[]): number[][] {
  return bits.map((b) => (b === 0 ? [1, -1] : [-1, 1]));
}

/** Differential Manchester 인코딩: 비트당 2개의 샘플 */
function encodeDiffManchester(bits: number[]): number[][] {
  const result: number[][] = [];
  let lastLevel = 1;
  for (const b of bits) {
    if (b === 0) {
      // 비트 시작에서 전이 발생
      lastLevel = -lastLevel;
      result.push([lastLevel, -lastLevel]);
      lastLevel = -lastLevel; // 중앙 전이 후
    } else {
      // 비트 시작에서 전이 없음
      result.push([lastLevel, -lastLevel]);
      lastLevel = -lastLevel; // 중앙 전이 후
    }
  }
  return result;
}

/** SVG 파형 경로 생성 (NRZ 계열) */
function generateNRZPath(
  levels: number[],
  width: number,
  height: number,
  padding: number
): string {
  const bitWidth = (width - padding * 2) / levels.length;
  const midY = height / 2;
  const amplitude = (height - padding * 2) / 2 - 10;
  let d = "";

  levels.forEach((level, i) => {
    const x = padding + i * bitWidth;
    const y = midY - level * amplitude;
    if (i === 0) {
      d += `M ${x} ${y}`;
    } else {
      const prevY = midY - levels[i - 1] * amplitude;
      if (prevY !== y) {
        d += ` L ${x} ${y}`;
      }
    }
    d += ` L ${x + bitWidth} ${y}`;
  });

  return d;
}

/** SVG 파형 경로 생성 (Manchester 계열 — 비트당 2 샘플) */
function generateManchesterPath(
  pairs: number[][],
  width: number,
  height: number,
  padding: number
): string {
  const bitWidth = (width - padding * 2) / pairs.length;
  const halfBit = bitWidth / 2;
  const midY = height / 2;
  const amplitude = (height - padding * 2) / 2 - 10;
  let d = "";

  pairs.forEach((pair, i) => {
    const x = padding + i * bitWidth;
    const y1 = midY - pair[0] * amplitude;
    const y2 = midY - pair[1] * amplitude;

    if (i === 0) {
      d += `M ${x} ${y1}`;
    } else {
      const prevPair = pairs[i - 1];
      const prevY2 = midY - prevPair[1] * amplitude;
      if (prevY2 !== y1) {
        d += ` L ${x} ${y1}`;
      }
    }
    d += ` L ${x + halfBit} ${y1}`;
    d += ` L ${x + halfBit} ${y2}`;
    d += ` L ${x + bitWidth} ${y2}`;
  });

  return d;
}

export default function SignalWaveVisualizer() {
  const [bitString, setBitString] = useState("10110010");
  const [selectedEncoding, setSelectedEncoding] = useState<EncodingType>("NRZ-L");
  const [showAll, setShowAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgWidth, setSvgWidth] = useState(700);

  const bits = bitString.split("").filter((c) => c === "0" || c === "1").map(Number);

  /** 반응형 너비 계산 */
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setSvgWidth(Math.min(containerRef.current.offsetWidth - 32, 900));
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const SVG_HEIGHT = 120;
  const PADDING = 20;

  /** 특정 인코딩의 SVG 경로 생성 */
  const getPath = useCallback(
    (enc: EncodingType) => {
      if (bits.length === 0) return "";
      switch (enc) {
        case "NRZ-L":
          return generateNRZPath(encodeNRZL(bits), svgWidth, SVG_HEIGHT, PADDING);
        case "NRZI":
          return generateNRZPath(encodeNRZI(bits), svgWidth, SVG_HEIGHT, PADDING);
        case "Manchester":
          return generateManchesterPath(encodeManchester(bits), svgWidth, SVG_HEIGHT, PADDING);
        case "Differential Manchester":
          return generateManchesterPath(encodeDiffManchester(bits), svgWidth, SVG_HEIGHT, PADDING);
      }
    },
    [bits, svgWidth]
  );

  /** 비트 구간 세로선 + 비트 값 표시 */
  const renderBitGrid = (w: number) => {
    if (bits.length === 0) return null;
    const bitWidth = (w - PADDING * 2) / bits.length;
    return bits.map((b, i) => {
      const x = PADDING + i * bitWidth;
      return (
        <g key={i}>
          <line
            x1={x}
            y1={8}
            x2={x}
            y2={SVG_HEIGHT - 8}
            className="stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          <text
            x={x + bitWidth / 2}
            y={16}
            textAnchor="middle"
            className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono font-bold"
          >
            {b}
          </text>
        </g>
      );
    });
  };

  /** 단일 파형 SVG */
  const renderWaveform = (enc: EncodingType, w: number) => {
    const colors = ENCODING_COLORS[enc];
    const path = getPath(enc);
    return (
      <svg width={w} height={SVG_HEIGHT} className="overflow-visible">
        {/* 중앙선(0V) */}
        <line
          x1={PADDING}
          y1={SVG_HEIGHT / 2}
          x2={w - PADDING}
          y2={SVG_HEIGHT / 2}
          className="stroke-zinc-300 dark:stroke-zinc-600"
          strokeWidth={1}
          strokeDasharray="6 4"
        />
        {/* 전압 레이블 */}
        <text x={4} y={28} className="fill-zinc-400 dark:fill-zinc-500 text-[9px] font-mono">
          +V
        </text>
        <text x={4} y={SVG_HEIGHT - 18} className="fill-zinc-400 dark:fill-zinc-500 text-[9px] font-mono">
          -V
        </text>
        {/* 비트 그리드 */}
        {renderBitGrid(w)}
        {/* 신호 파형 */}
        <motion.path
          d={path}
          fill="none"
          stroke={colors.light}
          className="dark:hidden"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
        <motion.path
          d={path}
          fill="none"
          stroke={colors.dark}
          className="hidden dark:block"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      </svg>
    );
  };

  const encodings: EncodingType[] = ["NRZ-L", "NRZI", "Manchester", "Differential Manchester"];

  return (
    <div ref={containerRef} className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            디지털 신호 인코딩 시각화
          </h3>
        </div>
        <div className="flex-1" />
        {/* 비트열 입력 */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">비트열:</label>
          <input
            type="text"
            value={bitString}
            onChange={(e) => {
              const v = e.target.value.replace(/[^01]/g, "").slice(0, 16);
              setBitString(v);
            }}
            placeholder="예: 10110010"
            className="w-36 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      <div className="p-5">
        {/* 인코딩 방식 선택 탭 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {encodings.map((enc) => {
            const active = selectedEncoding === enc;
            const colors = ENCODING_COLORS[enc];
            return (
              <button
                key={enc}
                onClick={() => setSelectedEncoding(enc)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? "text-white shadow-md"
                    : "text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
                style={active ? { background: colors.light } : undefined}
              >
                {enc}
              </button>
            );
          })}
          <div className="flex-1" />
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
          >
            {showAll ? "단일 보기" : "전체 비교"}
          </button>
        </div>

        {/* 설명 */}
        <AnimatePresence mode="wait">
          {!showAll && (
            <motion.div
              key={selectedEncoding}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="mb-4 px-4 py-3 rounded-xl text-xs leading-relaxed text-zinc-600 dark:text-zinc-400"
              style={{ background: ENCODING_COLORS[selectedEncoding].bg }}
            >
              <span className="font-bold text-zinc-700 dark:text-zinc-300">{selectedEncoding}</span>
              {" — "}
              {ENCODING_DESC[selectedEncoding]}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 파형 렌더링 */}
        {bits.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-sm text-zinc-400 dark:text-zinc-600">
            비트열을 입력하세요 (0과 1로만 구성)
          </div>
        ) : showAll ? (
          <div className="space-y-4">
            {encodings.map((enc) => (
              <div key={enc}>
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: ENCODING_COLORS[enc].light }}
                  />
                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">{enc}</span>
                </div>
                <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-2 overflow-x-auto">
                  {renderWaveform(enc, svgWidth)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            key={selectedEncoding}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-2 overflow-x-auto"
          >
            {renderWaveform(selectedEncoding, svgWidth)}
          </motion.div>
        )}
      </div>
    </div>
  );
}
