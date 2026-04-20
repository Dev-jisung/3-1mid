"use client";

import React from "react";
import Link from "next/link";
import {
  Monitor,
  Languages,
  Brain,
  Cpu,
  Code2,
  Calculator,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// 확장된 지성님의 위키 카테고리 데이터
const WIKI_DATA = [
  {
    icon: <Monitor className="text-blue-500" />,
    title: "CS",
    desc: "운영체제, 네트워크, 알고리즘",
    href: "/cs",
  },
  {
    icon: <Code2 className="text-emerald-500" />,
    title: "Programming",
    desc: "Next.js, TypeScript, Rust, Python",
    href: "/programming",
  },
  {
    icon: <Languages className="text-rose-500" />,
    title: "Language",
    desc: "English & Japanese",
    href: "/language",
  },
  {
    icon: <Brain className="text-violet-500" />,
    title: "Machine Learning", // ML -> Machine Learning
    desc: "통계학, 머신러닝 기초 및 분석",
    href: "/machine-learning", // 경로도 풀네임에 맞게 수정하는 것이 좋습니다.
  },
  {
    icon: <Cpu className="text-indigo-500" />,
    title: "Deep Learning", // DL -> Deep Learning
    desc: "신경망, PyTorch, 컴퓨터 비전",
    href: "/deep-learning",
  },
  {
    icon: <Calculator className="text-orange-500" />,
    title: "Math",
    desc: "이산수학 & 선형대수",
    href: "/math",
  },
];

export function WikiCardsSection() {
  return (
    // grid-cols-1 ~ lg:grid-cols-3 정도로 설정하면 카드가 많아져도 예쁘게 줄바꿈됩니다.
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl w-full mb-24 font-sans animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
      {WIKI_DATA.map((item) => (
        <RainbowCard key={item.title} {...item} />
      ))}
    </div>
  );
}

function RainbowCard({ icon, title, desc, href }: any) {
  return (
    <Link
      href={href}
      className="group relative p-[1px] rounded-[24px] overflow-hidden transition-all duration-500 hover:-translate-y-2 h-full block"
    >
      {/* 🌀 1. 회전하는 무지개 선 */}
      <div className="absolute inset-[-500%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* ✨ 2. Glow 효과 */}
      <div className="absolute inset-0 bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)] opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500 animate-[spin_4s_linear_infinite]" />

      {/* ⬜ 카드 본체 */}
      <Card className="relative h-full border-none bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[23px] z-10 overflow-hidden text-zinc-900 dark:text-zinc-100 transition-colors duration-500">
        <CardHeader className="flex flex-col items-center py-10 px-6">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 shadow-sm mb-4 group-hover:scale-110 transition-transform duration-500">
            {React.cloneElement(icon as React.ReactElement<any>, { size: 32 })}
          </div>
          <CardTitle className="text-2xl font-black tracking-tight text-center">
            {title}
          </CardTitle>
          <CardDescription className="text-center mt-2 font-medium opacity-80 px-2 break-keep">
            {desc}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
