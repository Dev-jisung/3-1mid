// path: src/components/visualization/network/SubnetCalculator.tsx
"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";

/**
 * CIDR 서브넷 계산기
 * - IP 주소와 프리픽스 길이를 입력하면 즉시 네트워크/브로드캐스트/호스트 범위 계산
 * - 32비트 이진수 시각화로 서브넷 마스크 원리를 직관적으로 이해
 */

/** IP 문자열 → 32비트 정수 */
function ipToInt(ip: string): number {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) return -1;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

/** 32비트 정수 → IP 문자열 */
function intToIp(n: number): string {
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff,
  ].join(".");
}

/** 프리픽스 길이 → 서브넷 마스크 정수 */
function prefixToMask(prefix: number): number {
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

/** 정수 → 8비트씩 끊은 이진수 배열 */
function intToBinaryOctets(n: number): string[] {
  const bin = n.toString(2).padStart(32, "0");
  return [bin.slice(0, 8), bin.slice(8, 16), bin.slice(16, 24), bin.slice(24, 32)];
}

/** 서브넷 정보 인터페이스 */
interface SubnetInfo {
  networkAddress: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  subnetMask: string;
  wildcardMask: string;
  totalHosts: number;
  usableHosts: number;
  ipClass: string;
  isPrivate: boolean;
  binaryNetwork: string[];
  binaryMask: string[];
}

/** 서브넷 정보 계산 */
function calculateSubnet(ip: string, prefix: number): SubnetInfo | null {
  const ipInt = ipToInt(ip);
  if (ipInt === -1 || prefix < 0 || prefix > 32) return null;

  const mask = prefixToMask(prefix);
  const network = (ipInt & mask) >>> 0;
  const wildcard = (~mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : totalHosts - 2;

  // IP 클래스 판별
  const firstOctet = (ipInt >>> 24) & 0xff;
  let ipClass = "E";
  if (firstOctet < 128) ipClass = "A";
  else if (firstOctet < 192) ipClass = "B";
  else if (firstOctet < 224) ipClass = "C";
  else if (firstOctet < 240) ipClass = "D (Multicast)";

  // 사설 IP 판별
  const isPrivate =
    (firstOctet === 10) ||
    (firstOctet === 172 && ((ipInt >>> 16) & 0xff) >= 16 && ((ipInt >>> 16) & 0xff) <= 31) ||
    (firstOctet === 192 && ((ipInt >>> 16) & 0xff) === 168);

  return {
    networkAddress: intToIp(network),
    broadcastAddress: intToIp(broadcast),
    firstHost: prefix >= 31 ? intToIp(network) : intToIp(network + 1),
    lastHost: prefix >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1),
    subnetMask: intToIp(mask),
    wildcardMask: intToIp(wildcard),
    totalHosts,
    usableHosts,
    ipClass,
    isPrivate,
    binaryNetwork: intToBinaryOctets(network),
    binaryMask: intToBinaryOctets(mask),
  };
}

export default function SubnetCalculator() {
  const [ipInput, setIpInput] = useState("192.168.1.130");
  const [prefix, setPrefix] = useState(26);

  const info = useMemo(() => calculateSubnet(ipInput, prefix), [ipInput, prefix]);

  /** 이진수 시각화: 네트워크 비트와 호스트 비트를 색으로 구분 */
  const renderBinaryVisualization = () => {
    if (!info) return null;
    const ipInt = ipToInt(ipInput);
    if (ipInt === -1) return null;
    const binary = ipInt.toString(2).padStart(32, "0");

    return (
      <div className="flex flex-wrap items-center gap-0.5 font-mono text-xs">
        {binary.split("").map((bit, i) => {
          const isNetwork = i < prefix;
          const isOctetBoundary = i > 0 && i % 8 === 0;
          return (
            <React.Fragment key={i}>
              {isOctetBoundary && <span className="text-zinc-300 dark:text-zinc-700 mx-0.5">.</span>}
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.01 }}
                className={`inline-flex w-5 h-6 items-center justify-center rounded-sm font-bold ${
                  isNetwork
                    ? "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                    : "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                }`}
              >
                {bit}
              </motion.span>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            CIDR 서브넷 계산기
          </h3>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* 입력 영역 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
          <div className="flex-1 w-full">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              IP 주소
            </label>
            <input
              type="text"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
              placeholder="192.168.1.0"
            />
          </div>
          <div className="w-full sm:w-36">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              프리픽스 (/{prefix})
            </label>
            <input
              type="range"
              min={0}
              max={32}
              value={prefix}
              onChange={(e) => setPrefix(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <div className="text-center text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
              /{prefix}
            </div>
          </div>
        </div>

        {/* 빠른 프리셋 */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: "클래스 A (/8)", ip: "10.0.0.1", pfx: 8 },
            { label: "클래스 B (/16)", ip: "172.16.0.1", pfx: 16 },
            { label: "클래스 C (/24)", ip: "192.168.1.1", pfx: 24 },
            { label: "/28 서브넷", ip: "192.168.1.100", pfx: 28 },
            { label: "루프백", ip: "127.0.0.1", pfx: 8 },
          ].map((p) => (
            <button
              key={p.label}
              onClick={() => { setIpInput(p.ip); setPrefix(p.pfx); }}
              className="px-3 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-cyan-50 hover:text-cyan-700 dark:hover:bg-cyan-900/20 dark:hover:text-cyan-400 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {info ? (
          <>
            {/* 이진수 시각화 */}
            <div className="px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-blue-200 dark:bg-blue-900 border border-blue-300 dark:border-blue-700" />
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">네트워크 비트 ({prefix})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-900 border border-emerald-300 dark:border-emerald-700" />
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">호스트 비트 ({32 - prefix})</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                {renderBinaryVisualization()}
              </div>
            </div>

            {/* 결과 테이블 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "네트워크 주소", value: info.networkAddress, color: "blue" },
                { label: "브로드캐스트 주소", value: info.broadcastAddress, color: "amber" },
                { label: "사용 가능 호스트 범위", value: `${info.firstHost} ~ ${info.lastHost}`, color: "emerald" },
                { label: "서브넷 마스크", value: info.subnetMask, color: "purple" },
                { label: "와일드카드 마스크", value: info.wildcardMask, color: "rose" },
                { label: "사용 가능 호스트 수", value: info.usableHosts.toLocaleString(), color: "cyan" },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`px-4 py-3 rounded-xl bg-${item.color}-50 dark:bg-${item.color}-950/30 border border-${item.color}-100 dark:border-${item.color}-900/50`}
                >
                  <div className={`text-[10px] font-medium text-${item.color}-500 dark:text-${item.color}-400 mb-1`}>
                    {item.label}
                  </div>
                  <div className={`font-mono text-sm font-bold text-${item.color}-800 dark:text-${item.color}-200 break-all`}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* 추가 정보 */}
            <div className="flex flex-wrap gap-3">
              <div className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                IP 클래스: <span className="font-bold">{info.ipClass}</span>
              </div>
              <div className={`px-3 py-1.5 rounded-full text-[11px] font-medium ${
                info.isPrivate
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                  : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
              }`}>
                {info.isPrivate ? "🔒 사설 IP" : "🌐 공인 IP"}
              </div>
              <div className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                총 주소: <span className="font-bold">{info.totalHosts.toLocaleString()}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-24 text-sm text-zinc-400 dark:text-zinc-600">
            올바른 IP 주소를 입력하세요 (예: 192.168.1.0)
          </div>
        )}
      </div>
    </div>
  );
}
