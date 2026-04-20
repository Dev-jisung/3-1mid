// path: src/components/visualization/network/CongestionControl.tsx
"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";

/**
 * TCP 혼잡 제어(Congestion Control) 시각화 컴포넌트
 * - Slow Start → Congestion Avoidance → Fast Recovery 과정을 cwnd 그래프로 시뮬레이션
 * - TCP Tahoe vs Reno 비교 가능
 * - 사용자가 이벤트(패킷 손실, 3 Dup ACK)를 트리거하여 cwnd 변화를 관찰
 */

type TCPVariant = "Tahoe" | "Reno";

/** 시뮬레이션 이벤트 */
interface CwndPoint {
  round: number;
  cwnd: number;
  ssthresh: number;
  phase: "Slow Start" | "Congestion Avoidance" | "Fast Recovery" | "Timeout";
  event?: string;
}

/** cwnd 시뮬레이션 실행 */
function simulateCongestionControl(
  variant: TCPVariant,
  maxRounds: number,
  lossRound: number,
  lossType: "timeout" | "3dupack"
): CwndPoint[] {
  const points: CwndPoint[] = [];
  let cwnd = 1;
  let ssthresh = 16;
  let phase: CwndPoint["phase"] = "Slow Start";

  for (let round = 0; round < maxRounds; round++) {
    // 이벤트 처리
    if (round === lossRound) {
      if (lossType === "timeout") {
        points.push({ round, cwnd, ssthresh, phase: "Timeout", event: "Timeout 발생!" });
        ssthresh = Math.max(Math.floor(cwnd / 2), 2);
        cwnd = 1;
        phase = "Slow Start";
        continue;
      } else {
        // 3 Duplicate ACK
        if (variant === "Tahoe") {
          points.push({ round, cwnd, ssthresh, phase: "Timeout", event: "3 Dup ACK (Tahoe: cwnd=1)" });
          ssthresh = Math.max(Math.floor(cwnd / 2), 2);
          cwnd = 1;
          phase = "Slow Start";
          continue;
        } else {
          // Reno: Fast Recovery
          points.push({ round, cwnd, ssthresh, phase: "Fast Recovery", event: "3 Dup ACK → Fast Recovery" });
          ssthresh = Math.max(Math.floor(cwnd / 2), 2);
          cwnd = ssthresh + 3; // inflated window
          phase = "Congestion Avoidance";
          continue;
        }
      }
    }

    points.push({ round, cwnd, ssthresh, phase });

    // cwnd 업데이트
    if (phase === "Slow Start") {
      cwnd *= 2; // 지수적 증가
      if (cwnd >= ssthresh) {
        cwnd = ssthresh;
        phase = "Congestion Avoidance";
      }
    } else if (phase === "Congestion Avoidance") {
      cwnd += 1; // 선형적 증가 (AIMD의 AI 부분)
    }

    // 최대 제한
    if (cwnd > 64) cwnd = 64;
  }

  return points;
}

/** 그래프 색상 */
const PHASE_COLORS: Record<string, { fill: string; stroke: string }> = {
  "Slow Start": { fill: "rgba(59,130,246,0.15)", stroke: "#3b82f6" },
  "Congestion Avoidance": { fill: "rgba(16,185,129,0.15)", stroke: "#10b981" },
  "Fast Recovery": { fill: "rgba(245,158,11,0.15)", stroke: "#f59e0b" },
  "Timeout": { fill: "rgba(239,68,68,0.15)", stroke: "#ef4444" },
};

export default function CongestionControl() {
  const [variant, setVariant] = useState<TCPVariant>("Reno");
  const [lossRound, setLossRound] = useState(12);
  const [lossType, setLossType] = useState<"timeout" | "3dupack">("3dupack");
  const [maxRounds] = useState(25);
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(600);

  /** 반응형 너비 */
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setChartWidth(Math.min(containerRef.current.offsetWidth - 40, 800));
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const data = useMemo(
    () => simulateCongestionControl(variant, maxRounds, lossRound, lossType),
    [variant, maxRounds, lossRound, lossType]
  );

  const CHART_HEIGHT = 280;
  const PADDING = { top: 30, right: 20, bottom: 40, left: 50 };
  const plotWidth = chartWidth - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  const maxCwnd = Math.max(...data.map((d) => d.cwnd), ...data.map((d) => d.ssthresh)) + 4;
  const maxRound = data.length;

  /** 좌표 변환 */
  const toX = useCallback((round: number) => PADDING.left + (round / maxRound) * plotWidth, [plotWidth, maxRound]);
  const toY = useCallback((cwnd: number) => PADDING.top + plotHeight - (cwnd / maxCwnd) * plotHeight, [plotHeight, maxCwnd]);

  /** cwnd 경로 생성 */
  const cwndPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.round)} ${toY(d.cwnd)}`).join(" ");

  /** ssthresh 경로 생성 */
  const ssthreshPath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(d.round)} ${toY(d.ssthresh)}`).join(" ");

  return (
    <div ref={containerRef} className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            TCP 혼잡 제어 시뮬레이션
          </h3>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* 제어 패널 */}
        <div className="flex flex-wrap items-center gap-3">
          {/* TCP 변종 선택 */}
          <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
            {(["Tahoe", "Reno"] as TCPVariant[]).map((v) => (
              <button
                key={v}
                onClick={() => setVariant(v)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  variant === v
                    ? "bg-rose-500 text-white"
                    : "bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                TCP {v}
              </button>
            ))}
          </div>

          {/* 손실 타입 */}
          <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
            {[
              { value: "3dupack" as const, label: "3 Dup ACK" },
              { value: "timeout" as const, label: "Timeout" },
            ].map((lt) => (
              <button
                key={lt.value}
                onClick={() => setLossType(lt.value)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  lossType === lt.value
                    ? "bg-amber-500 text-white"
                    : "bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {lt.label}
              </button>
            ))}
          </div>

          {/* 손실 발생 라운드 */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 dark:text-zinc-400">손실 발생:</label>
            <input
              type="range"
              min={4}
              max={20}
              value={lossRound}
              onChange={(e) => setLossRound(Number(e.target.value))}
              className="w-24 accent-rose-500"
            />
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Round {lossRound}</span>
          </div>
        </div>

        {/* 변종 설명 */}
        <div className="px-4 py-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {variant === "Tahoe" ? (
            <span>
              <span className="font-bold text-rose-700 dark:text-rose-300">TCP Tahoe</span>
              {" — Timeout 또는 3 Dup ACK 모두 cwnd를 1 MSS로 리셋하고 Slow Start부터 다시 시작한다. "}
              {"가장 보수적인 접근."}
            </span>
          ) : (
            <span>
              <span className="font-bold text-rose-700 dark:text-rose-300">TCP Reno</span>
              {" — Timeout 시 cwnd=1로 리셋(Tahoe와 동일). 3 Dup ACK 시 "}
              <span className="font-bold">Fast Recovery</span>
              {" 에 진입하여 cwnd를 ssthresh+3으로 설정 후 Congestion Avoidance로 전환. 더 공격적 회복."}
            </span>
          )}
        </div>

        {/* 그래프 */}
        <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-3 overflow-x-auto">
          <svg width={chartWidth} height={CHART_HEIGHT} className="overflow-visible">
            {/* Y축 그리드 + 라벨 */}
            {Array.from({ length: 6 }, (_, i) => {
              const val = Math.round((maxCwnd / 5) * i);
              const y = toY(val);
              return (
                <g key={`y-${i}`}>
                  <line
                    x1={PADDING.left}
                    y1={y}
                    x2={chartWidth - PADDING.right}
                    y2={y}
                    className="stroke-zinc-200 dark:stroke-zinc-800"
                    strokeWidth={0.5}
                  />
                  <text x={PADDING.left - 8} y={y + 4} textAnchor="end" className="fill-zinc-400 dark:fill-zinc-600 text-[9px] font-mono">
                    {val}
                  </text>
                </g>
              );
            })}

            {/* X축 라벨 */}
            {Array.from({ length: Math.min(maxRound, 10) }, (_, i) => {
              const round = Math.round((maxRound / 9) * i);
              return (
                <text
                  key={`x-${i}`}
                  x={toX(round)}
                  y={CHART_HEIGHT - 10}
                  textAnchor="middle"
                  className="fill-zinc-400 dark:fill-zinc-600 text-[9px] font-mono"
                >
                  {round}
                </text>
              );
            })}

            {/* 축 라벨 */}
            <text x={PADDING.left - 35} y={CHART_HEIGHT / 2} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-medium" transform={`rotate(-90, ${PADDING.left - 35}, ${CHART_HEIGHT / 2})`}>
              cwnd (MSS)
            </text>
            <text x={chartWidth / 2} y={CHART_HEIGHT - 0} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-medium">
              Transmission Round
            </text>

            {/* ssthresh 점선 */}
            <motion.path
              d={ssthreshPath}
              fill="none"
              className="stroke-amber-400 dark:stroke-amber-500"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2 }}
            />

            {/* cwnd 실선 */}
            <motion.path
              d={cwndPath}
              fill="none"
              className="stroke-blue-500 dark:stroke-blue-400"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
            />

            {/* 이벤트 마커 */}
            {data
              .filter((d) => d.event)
              .map((d) => (
                <g key={`event-${d.round}`}>
                  <motion.circle
                    cx={toX(d.round)}
                    cy={toY(d.cwnd)}
                    r={5}
                    className="fill-red-500"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                  />
                  <text
                    x={toX(d.round)}
                    y={toY(d.cwnd) - 12}
                    textAnchor="middle"
                    className="fill-red-500 dark:fill-red-400 text-[9px] font-bold"
                  >
                    {d.event}
                  </text>
                </g>
              ))}

            {/* 데이터 포인트 */}
            {data.map((d, i) => (
              <motion.circle
                key={i}
                cx={toX(d.round)}
                cy={toY(d.cwnd)}
                r={3}
                className={`${
                  d.phase === "Slow Start" ? "fill-blue-400" :
                  d.phase === "Congestion Avoidance" ? "fill-emerald-400" :
                  d.phase === "Fast Recovery" ? "fill-amber-400" :
                  "fill-red-400"
                }`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
              />
            ))}
          </svg>
        </div>

        {/* 범례 */}
        <div className="flex flex-wrap gap-4 justify-center">
          {[
            { label: "cwnd", color: "bg-blue-500" },
            { label: "ssthresh", color: "bg-amber-400", dashed: true },
            { label: "Slow Start", color: "bg-blue-400" },
            { label: "Congestion Avoidance", color: "bg-emerald-400" },
            { label: "Loss Event", color: "bg-red-500" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <div className={`w-3 h-0.5 ${item.color} rounded-full ${item.dashed ? "border-t border-dashed border-amber-500" : ""}`} />
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
