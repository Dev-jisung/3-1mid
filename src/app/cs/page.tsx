"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Cpu,
  Layers,
  Zap,
  Network,
  Database,
  Terminal,
  ArrowRight,
  BookOpen,
  Code2,
  BrainCircuit,
} from "lucide-react";

/** CS 과목 데이터 */
const csSubjects = [
  {
    id: "computer-architecture",
    title: "Computer Architecture",
    titleKo: "컴퓨터 구조",
    desc: "CPU의 작동 원리, 파이프라이닝, 캐시 메모리 등 하드웨어의 논리적 구조를 학습합니다.",
    icon: Cpu,
    gradient: "from-orange-500 to-amber-500",
    glowColor: "rgba(249,115,22,0.3)",
    bgDark: "dark:bg-orange-950/20",
    borderColor: "hover:border-orange-500/50",
    textColor: "text-orange-500",
    tags: ["ISA", "Pipeline", "Cache", "Memory Hierarchy"],
    articles: 8,
  },
  {
    id: "os",
    title: "Operating System",
    titleKo: "운영체제",
    desc: "프로세스 동기화, 메모리 할당, 가상 메모리 등 커널이 자원을 관리하는 메커니즘을 정리합니다.",
    icon: Terminal,
    gradient: "from-blue-500 to-cyan-500",
    glowColor: "rgba(59,130,246,0.3)",
    bgDark: "dark:bg-blue-950/20",
    borderColor: "hover:border-blue-500/50",
    textColor: "text-blue-500",
    tags: ["Process", "Thread", "Scheduling", "Memory"],
    articles: 15,
  },
  {
    id: "data-structure",
    title: "Data Structure",
    titleKo: "자료구조",
    desc: "선형·비선형 자료구조의 내부 구현 원리와 시간복잡도를 분석합니다.",
    icon: Layers,
    gradient: "from-emerald-500 to-teal-500",
    glowColor: "rgba(16,185,129,0.3)",
    bgDark: "dark:bg-emerald-950/20",
    borderColor: "hover:border-emerald-500/50",
    textColor: "text-emerald-500",
    tags: ["Tree", "Graph", "Hash", "Heap"],
    articles: 10,
  },
  {
    id: "algorithm",
    title: "Algorithm",
    titleKo: "알고리즘",
    desc: "분할 정복, 그리디, DP 등 문제 해결 전략과 Big-O 최적화 기법을 다룹니다.",
    icon: Zap,
    gradient: "from-yellow-500 to-orange-500",
    glowColor: "rgba(234,179,8,0.3)",
    bgDark: "dark:bg-yellow-950/20",
    borderColor: "hover:border-yellow-500/50",
    textColor: "text-yellow-500",
    tags: ["DP", "Greedy", "Graph", "Sort"],
    articles: 13,
  },
  {
    id: "network",
    title: "Computer Network",
    titleKo: "컴퓨터 네트워크",
    desc: "TCP/IP 4계층을 중심으로 데이터가 전 세계로 전달되는 물리적·논리적 과정을 정리합니다.",
    icon: Network,
    gradient: "from-purple-500 to-violet-500",
    glowColor: "rgba(168,85,247,0.3)",
    bgDark: "dark:bg-purple-950/20",
    borderColor: "hover:border-purple-500/50",
    textColor: "text-purple-500",
    tags: ["TCP/IP", "HTTP", "DNS", "Socket"],
    articles: 12,
  },
  {
    id: "database",
    title: "Database",
    titleKo: "데이터베이스",
    desc: "정규화, 인덱스 구조, 트랜잭션의 ACID 특성 등 데이터 무결성을 유지하는 설계를 학습합니다.",
    icon: Database,
    gradient: "from-rose-500 to-pink-500",
    glowColor: "rgba(244,63,94,0.3)",
    bgDark: "dark:bg-rose-950/20",
    borderColor: "hover:border-rose-500/50",
    textColor: "text-rose-500",
    tags: ["SQL", "Index", "ACID", "Normalization"],
    articles: 9,
  },
];

/** 과목 카드 컴포넌트 */
function SubjectCard({
  subject,
  index,
}: {
  subject: (typeof csSubjects)[0];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const Icon = subject.icon;

  return (
    <Link
      href={`/contents/cs/${subject.id}`}
      className={`group relative flex flex-col p-7 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md transition-all duration-300 cursor-pointer overflow-hidden ${subject.borderColor} hover:-translate-y-1.5 hover:shadow-2xl`}
      style={{
        animationDelay: `${index * 80}ms`,
        boxShadow: hovered ? `0 20px 60px ${subject.glowColor}` : undefined,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 배경 그라디언트 오버레이 */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 bg-gradient-to-br ${subject.gradient} pointer-events-none`}
      />

      {/* 모서리 장식 */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${subject.gradient} opacity-0 group-hover:opacity-10 rounded-bl-full transition-opacity duration-500 pointer-events-none`}
      />

      {/* 아이콘 + 기사 수 */}
      <div className="flex items-start justify-between mb-5">
        <div
          className={`p-2.5 rounded-xl bg-gradient-to-br ${subject.gradient} shadow-lg`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
          <BookOpen className="w-3 h-3" />
          <span>{subject.articles}개 문서</span>
        </div>
      </div>

      {/* 제목 */}
      <div className="mb-1">
        <p className={`text-xs font-semibold tracking-widest uppercase ${subject.textColor} mb-1`}>
          {subject.titleKo}
        </p>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
          {subject.title}
        </h2>
      </div>

      {/* 설명 */}
      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-5 flex-1">
        {subject.desc}
      </p>

      {/* 태그들 */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {subject.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* 하단 화살표 */}
      <div className="flex items-center gap-1 text-sm font-medium text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors">
        <span>학습 시작</span>
        <ArrowRight className="w-4 h-4 translate-x-0 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}

/** CS 페이지 통계 배너 */
function StatsBanner() {
  const stats = [
    { icon: BookOpen, label: "총 문서", value: "67" },
    { icon: Code2, label: "코드 예제", value: "200+" },
    { icon: BrainCircuit, label: "과목", value: "6" },
  ];
  return (
    <div className="flex flex-wrap justify-center gap-6 mb-16">
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700"
        >
          <Icon className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
          <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
          <span className="text-sm font-bold text-zinc-900 dark:text-white">{value}</span>
        </div>
      ))}
    </div>
  );
}

/** CS 허브 메인 페이지 */
export default function CSPage() {
  return (
    <div className="relative flex flex-col items-center min-h-screen pt-24 pb-28 px-6 overflow-x-hidden">
      {/* 배경 오브 */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-500/8 blur-[140px] rounded-full" />
        <div className="absolute bottom-[-5%] right-[5%] w-[400px] h-[400px] bg-purple-500/5 dark:bg-purple-500/8 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] bg-emerald-500/4 dark:bg-emerald-500/6 blur-[100px] rounded-full" />
      </div>

      {/* 헤더 섹션 */}
      <div className="max-w-3xl w-full text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* 배지 */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold tracking-wider uppercase mb-6">
          <BrainCircuit className="w-3.5 h-3.5" />
          Knowledge Archive
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-5 tracking-tight">
          <span className="bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-900 dark:from-white dark:via-zinc-300 dark:to-white bg-clip-text text-transparent">
            Computer
          </span>
          <br />
          <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
            Science
          </span>
        </h1>

        <p className="text-zinc-500 dark:text-zinc-400 text-lg leading-relaxed max-w-xl mx-auto">
          3학년 복학 대비, 전공 핵심 6과목을 MIT 수준의 깊이로 정리한
          <br />
          <strong className="text-zinc-700 dark:text-zinc-300">지성의 개인 위키 아카이브.</strong>
        </p>
      </div>

      {/* 통계 배너 */}
      <StatsBanner />

      {/* 과목 카드 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-6xl animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
        {csSubjects.map((subject, index) => (
          <SubjectCard key={subject.id} subject={subject} index={index} />
        ))}
      </div>

      {/* 하단 학습 제안 */}
      <div className="mt-20 max-w-2xl w-full text-center animate-in fade-in duration-1000 delay-500">
        <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950 shadow-sm">
          <BrainCircuit className="w-8 h-8 mx-auto mb-4 text-blue-500" />
          <h3 className="text-xl font-bold text-zinc-800 dark:text-zinc-100 mb-2">학습 권장 순서</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-5">
            CS 초보자라면{" "}
            <strong className="text-zinc-700 dark:text-zinc-300">자료구조 → 알고리즘 → 운영체제 → 컴퓨터구조 → 네트워크 → 데이터베이스</strong>{" "}
            순으로 학습을 권장합니다.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {["자료구조", "알고리즘", "운영체제", "컴퓨터구조", "네트워크", "데이터베이스"].map(
              (v, i) => (
                <span key={v} className="flex items-center gap-1">
                  <span className="text-xs px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-medium">
                    {i + 1}. {v}
                  </span>
                  {i < 5 && <span className="text-zinc-300 dark:text-zinc-700">›</span>}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
