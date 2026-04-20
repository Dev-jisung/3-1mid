// path: src/components/visualization/network/TCPHandshake.tsx
"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * TCP 3-Way Handshake & 4-Way Termination 시각화 컴포넌트
 * - 클라이언트↔서버 간 패킷 교환을 애니메이션으로 시각화
 * - 각 단계의 상태 전이와 시퀀스/ACK 번호를 명확히 표시
 */

type HandshakeMode = "3-way" | "4-way";

/** 패킷 정보 */
interface Packet {
  id: string;
  from: "client" | "server";
  to: "client" | "server";
  label: string;
  flags: string;
  seq?: string;
  ack?: string;
  description: string;
  clientState: string;
  serverState: string;
}

/** 3-Way Handshake 패킷 시퀀스 */
const HANDSHAKE_3WAY: Packet[] = [
  {
    id: "syn",
    from: "client",
    to: "server",
    label: "SYN",
    flags: "SYN",
    seq: "seq=x",
    description: "클라이언트가 연결 요청. 초기 시퀀스 번호(ISN) x를 전송.",
    clientState: "SYN_SENT",
    serverState: "LISTEN",
  },
  {
    id: "syn-ack",
    from: "server",
    to: "client",
    label: "SYN+ACK",
    flags: "SYN, ACK",
    seq: "seq=y",
    ack: "ack=x+1",
    description: "서버가 연결 수락. 자신의 ISN y와 클라이언트의 SYN에 대한 ACK(x+1)를 전송.",
    clientState: "SYN_SENT",
    serverState: "SYN_RCVD",
  },
  {
    id: "ack",
    from: "client",
    to: "server",
    label: "ACK",
    flags: "ACK",
    seq: "seq=x+1",
    ack: "ack=y+1",
    description: "클라이언트가 서버의 SYN에 대한 ACK 전송. 양방향 연결 수립 완료.",
    clientState: "ESTABLISHED",
    serverState: "ESTABLISHED",
  },
];

/** 4-Way Termination 패킷 시퀀스 */
const HANDSHAKE_4WAY: Packet[] = [
  {
    id: "fin1",
    from: "client",
    to: "server",
    label: "FIN",
    flags: "FIN, ACK",
    seq: "seq=u",
    ack: "ack=v",
    description: "클라이언트가 연결 종료 요청. 더 이상 보낼 데이터 없음.",
    clientState: "FIN_WAIT_1",
    serverState: "ESTABLISHED",
  },
  {
    id: "ack1",
    from: "server",
    to: "client",
    label: "ACK",
    flags: "ACK",
    seq: "seq=v",
    ack: "ack=u+1",
    description: "서버가 FIN 수신 확인. 아직 서버→클라이언트 방향은 열려 있을 수 있음 (Half-Close).",
    clientState: "FIN_WAIT_2",
    serverState: "CLOSE_WAIT",
  },
  {
    id: "fin2",
    from: "server",
    to: "client",
    label: "FIN",
    flags: "FIN, ACK",
    seq: "seq=w",
    ack: "ack=u+1",
    description: "서버도 데이터 전송 완료 후 FIN 전송. 연결 종료 요청.",
    clientState: "FIN_WAIT_2",
    serverState: "LAST_ACK",
  },
  {
    id: "ack2",
    from: "client",
    to: "server",
    label: "ACK",
    flags: "ACK",
    seq: "seq=u+1",
    ack: "ack=w+1",
    description: "클라이언트가 서버 FIN 확인. TIME_WAIT 상태에서 2MSL 대기 후 CLOSED.",
    clientState: "TIME_WAIT",
    serverState: "CLOSED",
  },
];

export default function TCPHandshake() {
  const [mode, setMode] = useState<HandshakeMode>("3-way");
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const packets = mode === "3-way" ? HANDSHAKE_3WAY : HANDSHAKE_4WAY;
  const maxStep = packets.length - 1;

  /** 자동 재생 */
  const play = useCallback(() => {
    setIsPlaying(true);
    setCurrentStep(-1);

    let step = 0;
    const advance = () => {
      setCurrentStep(step);
      step++;
      if (step <= (mode === "3-way" ? 2 : 3)) {
        timerRef.current = setTimeout(advance, 1200);
      } else {
        setIsPlaying(false);
      }
    };
    timerRef.current = setTimeout(advance, 400);
  }, [mode]);

  /** 정리 */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  /** 모드 변경 시 리셋 */
  const handleModeChange = (newMode: HandshakeMode) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setMode(newMode);
    setCurrentStep(-1);
    setIsPlaying(false);
  };

  /** 현재 상태 가져오기 */
  const getCurrentStates = () => {
    if (currentStep < 0) {
      return {
        client: mode === "3-way" ? "CLOSED" : "ESTABLISHED",
        server: mode === "3-way" ? "LISTEN" : "ESTABLISHED",
      };
    }
    const pkt = packets[currentStep];
    return { client: pkt.clientState, server: pkt.serverState };
  };

  const states = getCurrentStates();

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            TCP {mode === "3-way" ? "3-Way Handshake" : "4-Way Termination"}
          </h3>
        </div>
        <div className="flex-1" />
        {/* 모드 전환 */}
        <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
          {(["3-way", "4-way"] as HandshakeMode[]).map((m) => (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === m
                  ? "bg-orange-500 text-white"
                  : "bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {m === "3-way" ? "연결 수립" : "연결 종료"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* 제어 버튼 */}
        <div className="flex items-center gap-3">
          <button
            onClick={play}
            disabled={isPlaying}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 transition-colors"
          >
            {isPlaying ? "재생 중..." : "▶ 자동 재생"}
          </button>
          <button
            onClick={() => setCurrentStep(Math.max(-1, currentStep - 1))}
            disabled={currentStep <= -1 || isPlaying}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            ◀ 이전
          </button>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            {currentStep + 1} / {maxStep + 1}
          </span>
          <button
            onClick={() => setCurrentStep(Math.min(maxStep, currentStep + 1))}
            disabled={currentStep >= maxStep || isPlaying}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            다음 ▶
          </button>
        </div>

        {/* 클라이언트 ↔ 서버 시각화 */}
        <div className="relative">
          {/* 헤더: 클라이언트/서버 라벨 */}
          <div className="flex justify-between mb-4">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300">Client</span>
              </div>
              <motion.div
                key={states.client}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 px-3 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400"
              >
                {states.client}
              </motion.div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Server</span>
              </div>
              <motion.div
                key={states.server}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400"
              >
                {states.server}
              </motion.div>
            </div>
          </div>

          {/* 패킷 타임라인 */}
          <div className="relative mx-8 sm:mx-16 space-y-6 py-4">
            {/* 좌우 세로선 */}
            <div className="absolute left-0 top-0 bottom-0 w-px bg-blue-200 dark:bg-blue-800" />
            <div className="absolute right-0 top-0 bottom-0 w-px bg-emerald-200 dark:bg-emerald-800" />

            {packets.map((pkt, idx) => {
              const isActive = idx <= currentStep;
              const isCurrent = idx === currentStep;
              const isLeftToRight = pkt.from === "client";

              return (
                <AnimatePresence key={pkt.id}>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="relative"
                    >
                      {/* 화살표 + 라벨 */}
                      <div className={`flex items-center gap-2 ${isLeftToRight ? "" : "flex-row-reverse"}`}>
                        <div className={`w-2 h-2 rounded-full ${isLeftToRight ? "bg-blue-500" : "bg-emerald-500"}`} />
                        <div className="flex-1 relative">
                          {/* 화살표 선 */}
                          <div className={`h-px ${isCurrent ? "bg-orange-400" : "bg-zinc-300 dark:bg-zinc-700"}`} />
                          {/* 화살표 머리 */}
                          <div
                            className={`absolute top-1/2 -translate-y-1/2 w-0 h-0 ${
                              isLeftToRight
                                ? "right-0 border-l-[6px] border-y-[4px] border-y-transparent"
                                : "left-0 border-r-[6px] border-y-[4px] border-y-transparent"
                            } ${isCurrent
                              ? isLeftToRight ? "border-l-orange-400" : "border-r-orange-400"
                              : isLeftToRight ? "border-l-zinc-400 dark:border-l-zinc-600" : "border-r-zinc-400 dark:border-r-zinc-600"
                            }`}
                          />
                          {/* 라벨 */}
                          <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isCurrent
                                ? "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300"
                                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                            }`}>
                              {pkt.label}
                            </span>
                            {pkt.seq && (
                              <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-600">
                                {pkt.seq}
                              </span>
                            )}
                            {pkt.ack && (
                              <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-600">
                                {pkt.ack}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${isLeftToRight ? "bg-emerald-500" : "bg-blue-500"}`} />
                      </div>

                      {/* 설명 (현재 단계만) */}
                      {isCurrent && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-3 px-4 py-2.5 rounded-xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/40 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed"
                        >
                          <span className="font-bold text-orange-700 dark:text-orange-300">Flags: [{pkt.flags}]</span>
                          {" — "}
                          {pkt.description}
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              );
            })}
          </div>

          {/* TIME_WAIT 설명 (4-way 완료 시) */}
          {mode === "4-way" && currentStep === maxStep && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed"
            >
              <span className="font-bold text-amber-700 dark:text-amber-300">TIME_WAIT (2MSL)</span>
              {" — 클라이언트는 마지막 ACK 전송 후 2×MSL(Maximum Segment Lifetime, 보통 60초) 동안 대기한다. "}
              {"이는 ①마지막 ACK가 유실되었을 때 서버의 FIN 재전송에 응답하기 위함이고, "}
              {"②이전 연결의 지연 패킷이 새 연결과 혼동되는 것을 방지하기 위함이다."}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
