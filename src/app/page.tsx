"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Monitor, Languages, Brain, Cpu, Code2, Calculator,
  ArrowRight, Sparkles, Star, BookOpen
} from "lucide-react";
import { ThemeToggle } from "../components/landing/ThemeToggle";
import { Terminal } from "../components/landing/Terminal";
import { TechStack } from "../components/landing/TechStack";

/** 위키 카테고리 - 업그레이드된 데이터 */
const WIKI_CATEGORIES = [
  {
    icon: Monitor,
    title: "Computer Science",
    titleShort: "CS",
    desc: "운영체제 · 네트워크 · 알고리즘 · 자료구조",
    href: "/cs",
    gradient: "from-blue-500 to-cyan-500",
    glow: "rgba(59,130,246,0.25)",
    docs: 67,
  },
  {
    icon: Code2,
    title: "Programming",
    titleShort: "Programming",
    desc: "Next.js · TypeScript · Rust · Python",
    href: "/programming",
    gradient: "from-emerald-500 to-teal-500",
    glow: "rgba(16,185,129,0.25)",
    docs: 24,
  },
  {
    icon: Languages,
    title: "Language",
    titleShort: "Language",
    desc: "English & Japanese 외국어 학습 기록",
    href: "/language",
    gradient: "from-rose-500 to-pink-500",
    glow: "rgba(244,63,94,0.25)",
    docs: 12,
  },
  {
    icon: Brain,
    title: "Machine Learning",
    titleShort: "ML",
    desc: "통계학 · 머신러닝 기초 및 심화 분석",
    href: "/machine-learning",
    gradient: "from-violet-500 to-purple-500",
    glow: "rgba(139,92,246,0.25)",
    docs: 18,
  },
  {
    icon: Cpu,
    title: "Deep Learning",
    titleShort: "DL",
    desc: "신경망 · PyTorch · 컴퓨터 비전",
    href: "/deep-learning",
    gradient: "from-indigo-500 to-blue-500",
    glow: "rgba(99,102,241,0.25)",
    docs: 15,
  },
  {
    icon: Star,
    title: "3rd Year 1st Semester",
    titleShort: "3-1",
    desc: "운영체제 · 인공지능 · 전공 필수 과목 정리",
    href: "/3-1",
    gradient: "from-amber-400 to-orange-500",
    glow: "rgba(251,191,36,0.25)",
    docs: 10,
  },
];

/** 개별 위키 카테고리 카드 */
function WikiCard({
  cat,
  index,
}: {
  cat: (typeof WIKI_CATEGORIES)[0];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const Icon = cat.icon;
  return (
    <Link
      href={cat.href}
      className="group relative p-[1px] rounded-[22px] overflow-hidden transition-all duration-500 hover:-translate-y-2 block"
      style={{ animationDelay: `${index * 60}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 무지개 테두리 */}
      <div className="absolute inset-[-500%] animate-[spin_5s_linear_infinite] bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500 animate-[spin_5s_linear_infinite] bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)]"
      />

      {/* 카드 본체 */}
      <div
        className="relative h-full flex flex-col gap-4 p-7 rounded-[21px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl z-10 transition-colors duration-500"
        style={{ boxShadow: hovered ? `0 24px 60px ${cat.glow}` : undefined }}
      >
        {/* 아이콘 + 문서 수 */}
        <div className="flex items-center justify-between">
          <div
            className={`p-2.5 rounded-xl bg-gradient-to-br ${cat.gradient} shadow-lg`}
          >
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
            <BookOpen className="w-3 h-3" />
            <span>{cat.docs}개</span>
          </div>
        </div>

        {/* 텍스트 */}
        <div>
          <h3 className="text-xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {cat.titleShort}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed break-keep">
            {cat.desc}
          </p>
        </div>

        {/* 화살표 */}
        <div className="flex items-center gap-1 text-xs text-zinc-400 group-hover:text-blue-500 transition-colors mt-auto">
          <span>탐색하기</span>
          <ArrowRight className="w-3.5 h-3.5 translate-x-0 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

/** 섹션 구분 헤더 */
function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="w-full max-w-6xl flex items-center gap-6 mb-8">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-blue-500" />
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          {label}
        </span>
      </div>
      <div className="h-px flex-1 bg-gradient-to-r from-zinc-200 dark:from-zinc-800 to-transparent" />
      <h2 className="text-2xl font-black tracking-tight text-zinc-800 dark:text-zinc-200 uppercase">
        {title}
      </h2>
    </div>
  );
}

/** 랜딩 페이지 */
export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-white dark:bg-zinc-950" />;
  }

  return (
    <div className="relative flex flex-col items-center justify-start min-h-screen pt-20 pb-24 px-6 overflow-y-auto overflow-x-hidden transition-colors duration-500">

      {/* ─── 배경 애니메이션 ─── */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* 메인 오브 */}
        <div className="absolute top-[-8%] left-[-5%] w-[45%] h-[45%] bg-blue-500/8 blur-[130px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[40%] h-[40%] bg-purple-500/8 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-[30%] left-[55%] w-[30%] h-[30%] bg-emerald-500/5 blur-[100px] rounded-full animate-pulse" />

        {/* 미세 그리드 패턴 */}
        <div
          className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)`,
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      {/* ─── 다크모드 토글 ─── */}
      <ThemeToggle />

      {/* ─── Hero 섹션: 터미널 + 기술스택 ─── */}
      <div className="flex flex-col lg:flex-row items-start justify-center gap-16 w-full max-w-[1400px] mb-28 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <Terminal />
        <TechStack />
      </div>

      {/* ─── 위키 카테고리 섹션 ─── */}
      <SectionHeader label="Knowledge Base" title="Wiki" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full mb-28 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
        {WIKI_CATEGORIES.map((cat, i) => (
          <WikiCard key={cat.href} cat={cat} index={i} />
        ))}
      </div>

      {/* ─── 푸터 태그라인 ─── */}
      <div className="flex items-center gap-2 text-sm text-zinc-400 dark:text-zinc-600 animate-in fade-in duration-1000 delay-500">
        <Star className="w-4 h-4 text-yellow-400" />
        <span>Built with Next.js 15 · Nextra 4 · TypeScript</span>
        <Star className="w-4 h-4 text-yellow-400" />
      </div>
    </div>
  );
}
