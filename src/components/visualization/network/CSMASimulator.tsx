// path: src/components/visualization/network/CSMASimulator.tsx
"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * CSMA/CD & CSMA/CA 충돌 시뮬레이터
 * - 여러 노드가 공유 매체에 프레임을 전송하는 과정을 타임라인으로 시각화
 * - 충돌(Collision) 발생 시 백오프(Backoff) 알고리즘 동작을 실시간 표시
 */

/** 프로토콜 모드 */
type ProtocolMode = "CSMA/CD" | "CSMA/CA";

/** 노드 상태 */
type NodeState = "idle" | "sensing" | "transmitting" | "collision" | "backoff" | "success" | "waiting-ack";

/** 시뮬레이션 이벤트 */
interface SimEvent {
  tick: number;
  nodeId: number;
  state: NodeState;
  message: string;
}

/** 노드 색상 팔레트 */
const NODE_COLORS = [
  { bg: "bg-blue-500", text: "text-blue-500", light: "bg-blue-100 dark:bg-blue-950/40", border: "border-blue-300 dark:border-blue-800" },
  { bg: "bg-emerald-500", text: "text-emerald-500", light: "bg-emerald-100 dark:bg-emerald-950/40", border: "border-emerald-300 dark:border-emerald-800" },
  { bg: "bg-amber-500", text: "text-amber-500", light: "bg-amber-100 dark:bg-amber-950/40", border: "border-amber-300 dark:border-amber-800" },
  { bg: "bg-rose-500", text: "text-rose-500", light: "bg-rose-100 dark:bg-rose-950/40", border: "border-rose-300 dark:border-rose-800" },
];

/** 상태별 아이콘 */
const STATE_ICONS: Record<NodeState, string> = {
  idle: "⏸",
  sensing: "👂",
  transmitting: "📡",
  collision: "💥",
  backoff: "⏳",
  success: "✅",
  "waiting-ack": "📨",
};

/** 상태별 라벨 */
const STATE_LABELS: Record<NodeState, string> = {
  idle: "대기",
  sensing: "채널 감지",
  transmitting: "전송 중",
  collision: "충돌 발생!",
  backoff: "백오프 대기",
  success: "전송 완료",
  "waiting-ack": "ACK 대기",
};

export default function CSMASimulator() {
  const [mode, setMode] = useState<ProtocolMode>("CSMA/CD");
  const [nodeCount, setNodeCount] = useState(3);
  const [events, setEvents] = useState<SimEvent[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTick, setCurrentTick] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const eventsRef = useRef<SimEvent[]>([]);

  /** 시뮬레이션 리셋 */
  const reset = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setEvents([]);
    setCurrentTick(0);
    setIsRunning(false);
    eventsRef.current = [];
  }, []);

  /** CSMA/CD 시뮬레이션 실행 */
  const runSimulation = useCallback(() => {
    reset();
    setIsRunning(true);

    const allEvents: SimEvent[] = [];
    const nodeStates: { state: NodeState; backoff: number; attempts: number }[] = Array.from(
      { length: nodeCount },
      () => ({ state: "idle", backoff: 0, attempts: 0 })
    );

    // 각 노드가 전송을 시도하는 시점을 랜덤 배치
    const startTicks = Array.from({ length: nodeCount }, () => Math.floor(Math.random() * 3));

    let tick = 0;
    const maxTicks = 30;

    while (tick < maxTicks) {
      const transmitting: number[] = [];

      for (let n = 0; n < nodeCount; n++) {
        const ns = nodeStates[n];

        if (ns.state === "success") continue;

        if (ns.state === "backoff") {
          ns.backoff--;
          if (ns.backoff <= 0) {
            ns.state = "sensing";
            allEvents.push({ tick, nodeId: n, state: "sensing", message: "채널 재감지 중..." });
          } else {
            allEvents.push({ tick, nodeId: n, state: "backoff", message: `백오프 대기 (${ns.backoff} tick 남음)` });
          }
          continue;
        }

        if (tick >= startTicks[n] && ns.state === "idle") {
          ns.state = "sensing";
          allEvents.push({ tick, nodeId: n, state: "sensing", message: "채널 감지 중..." });
          continue;
        }

        if (ns.state === "sensing") {
          // 채널이 비어있으면 전송 시작
          ns.state = "transmitting";
          transmitting.push(n);
          if (mode === "CSMA/CA") {
            allEvents.push({ tick, nodeId: n, state: "waiting-ack", message: "RTS 전송 후 CTS 대기" });
          } else {
            allEvents.push({ tick, nodeId: n, state: "transmitting", message: "프레임 전송 시작!" });
          }
          continue;
        }

        if (ns.state === "transmitting") {
          transmitting.push(n);
          allEvents.push({ tick, nodeId: n, state: "transmitting", message: "프레임 전송 중..." });
        }

        if (ns.state === "waiting-ack") {
          transmitting.push(n);
          allEvents.push({ tick, nodeId: n, state: "transmitting", message: "데이터 전송 중..." });
          ns.state = "transmitting";
        }

        if (ns.state === "idle" && tick < startTicks[n]) {
          allEvents.push({ tick, nodeId: n, state: "idle", message: "아직 전송 대기" });
        }
      }

      // 충돌 감지
      if (transmitting.length > 1) {
        for (const n of transmitting) {
          nodeStates[n].state = "collision";
          nodeStates[n].attempts++;
          // 이진 지수 백오프
          const maxSlots = Math.pow(2, Math.min(nodeStates[n].attempts, 10));
          nodeStates[n].backoff = Math.floor(Math.random() * maxSlots) + 1;
          nodeStates[n].state = "backoff";
          allEvents.push({
            tick,
            nodeId: n,
            state: "collision",
            message: `충돌! 백오프 ${nodeStates[n].backoff} tick (시도 #${nodeStates[n].attempts})`,
          });
        }
      } else if (transmitting.length === 1) {
        // 단일 노드 전송 → 다음 tick에서 성공
        const n = transmitting[0];
        nodeStates[n].state = "success";
        allEvents.push({ tick, nodeId: n, state: "success", message: "전송 성공! ✅" });
      }

      tick++;

      // 모두 성공하면 종료
      if (nodeStates.every((ns) => ns.state === "success")) break;
    }

    eventsRef.current = allEvents;

    // 타임라인 애니메이션
    let displayTick = 0;
    timerRef.current = setInterval(() => {
      const tickEvents = allEvents.filter((e) => e.tick <= displayTick);
      setEvents([...tickEvents]);
      setCurrentTick(displayTick);

      const maxTick = Math.max(...allEvents.map((e) => e.tick));
      if (displayTick >= maxTick) {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsRunning(false);
      }
      displayTick++;
    }, 600);
  }, [mode, nodeCount, reset]);

  /** 컴포넌트 언마운트 시 타이머 정리 */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  /** 특정 tick에서 특정 노드의 최신 이벤트 가져오기 */
  const getNodeCurrentEvent = (nodeId: number): SimEvent | null => {
    const nodeEvents = events.filter((e) => e.nodeId === nodeId);
    return nodeEvents.length > 0 ? nodeEvents[nodeEvents.length - 1] : null;
  };

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            CSMA 충돌 시뮬레이터
          </h3>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* 제어 패널 */}
        <div className="flex flex-wrap items-center gap-3">
          {/* 프로토콜 선택 */}
          <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
            {(["CSMA/CD", "CSMA/CA"] as ProtocolMode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); reset(); }}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === m
                    ? "bg-purple-500 text-white"
                    : "bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* 노드 수 */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 dark:text-zinc-400">노드:</label>
            <select
              value={nodeCount}
              onChange={(e) => { setNodeCount(Number(e.target.value)); reset(); }}
              className="px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300"
            >
              {[2, 3, 4].map((n) => (
                <option key={n} value={n}>{n}개</option>
              ))}
            </select>
          </div>

          <div className="flex-1" />

          {/* 실행/리셋 */}
          <button
            onClick={runSimulation}
            disabled={isRunning}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50 transition-colors"
          >
            {isRunning ? "시뮬레이션 중..." : "▶ 실행"}
          </button>
          <button
            onClick={reset}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            리셋
          </button>
        </div>

        {/* 프로토콜 설명 */}
        <div className="px-4 py-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {mode === "CSMA/CD" ? (
            <span><span className="font-bold text-purple-700 dark:text-purple-300">CSMA/CD</span> — 전송 중 충돌을 감지하면 즉시 전송 중단 후 Jam Signal 전송, 이진 지수 백오프(Binary Exponential Backoff) 후 재시도. (유선 이더넷)</span>
          ) : (
            <span><span className="font-bold text-purple-700 dark:text-purple-300">CSMA/CA</span> — 전송 전 RTS/CTS 교환으로 충돌을 사전 회피. 무선 환경에서는 충돌 감지가 불가능하므로 회피(Avoidance) 전략 사용. (Wi-Fi 802.11)</span>
          )}
        </div>

        {/* 노드 상태 현황 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: nodeCount }, (_, i) => {
            const ev = getNodeCurrentEvent(i);
            const color = NODE_COLORS[i % NODE_COLORS.length];
            const state = ev?.state ?? "idle";
            return (
              <motion.div
                key={i}
                layout
                className={`px-4 py-3 rounded-xl border ${color.border} ${color.light} transition-colors`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`w-3 h-3 rounded-full ${color.bg}`} />
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-200">
                    Node {String.fromCharCode(65 + i)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{STATE_ICONS[state]}</span>
                  <span className={`text-[11px] font-medium ${
                    state === "collision" ? "text-red-500" :
                    state === "success" ? "text-emerald-500" :
                    "text-zinc-500 dark:text-zinc-400"
                  }`}>
                    {STATE_LABELS[state]}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* 이벤트 로그 */}
        {events.length > 0 && (
          <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 max-h-48 overflow-y-auto">
            <div className="p-3 space-y-1">
              <AnimatePresence>
                {events.slice(-15).map((ev, idx) => {
                  const color = NODE_COLORS[ev.nodeId % NODE_COLORS.length];
                  return (
                    <motion.div
                      key={`${ev.tick}-${ev.nodeId}-${idx}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-[11px] font-mono"
                    >
                      <span className="text-zinc-400 dark:text-zinc-600 w-8 text-right">T={ev.tick}</span>
                      <div className={`w-1.5 h-1.5 rounded-full ${color.bg}`} />
                      <span className={`font-semibold ${color.text} w-14`}>
                        Node {String.fromCharCode(65 + ev.nodeId)}
                      </span>
                      <span className={`${
                        ev.state === "collision" ? "text-red-500 font-bold" :
                        ev.state === "success" ? "text-emerald-500" :
                        "text-zinc-500 dark:text-zinc-400"
                      }`}>
                        {ev.message}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
