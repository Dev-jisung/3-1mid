"use client";

import Link from "next/link";
import React from "react";
import { BookText, PenLine, LayoutTemplate } from "lucide-react";
import { Card } from "@/components/ui/card";

const PROJECTS = [
  {
    icon: <BookText className="w-6 h-6" />,
    title: "Tech Blog",
    desc: "깊이 있는 기술 분석과 트러블슈팅 사례를 기록하는 공간입니다.",
    href: "/blog",
    tag: "Insight",
  },
  {
    icon: <PenLine className="w-6 h-6" />,
    title: "Daily Log",
    desc: "성장을 위한 매일의 고민과 학습 과정을 기록하는 일기장입니다.",
    href: "/log",
    tag: "Diary",
  },
  {
    icon: <LayoutTemplate className="w-6 h-6" />,
    title: "Playbook",
    desc: "다양한 프레임워크의 실전 활용 예시를 모아둔 레시피입니다.",
    href: "/playbook",
    tag: "Example",
  },
];

export function ProjectCardsSection() {
  return (
    <div className="w-full max-w-6xl space-y-6 font-sans">
      <div className="flex items-center gap-4 px-2 font-sans">
        <h2 className="text-2xl font-black tracking-tight text-zinc-800 dark:text-zinc-200 uppercase">
          Upcoming Projects
        </h2>
        <div className="h-px flex-1 bg-linear-to-r from-zinc-200 dark:from-zinc-800 to-transparent" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PROJECTS.map((project) => (
          <WideProjectCard key={project.title} {...project} />
        ))}
      </div>
    </div>
  );
}

function WideProjectCard({ icon, title, desc, href, tag }: any) {
  return (
    <Link
      href={href}
      className="group relative p-[1px] rounded-[32px] overflow-hidden transition-all duration-500 hover:-translate-y-2 block"
    >
      {/* 🌀 1. 실제 회전하는 무지개 선 (1px) */}
      <div className="absolute inset-[-500%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* ✨ 2. 테두리를 더 선명하게 보이게 하는 Glow 효과 (여기가 핵심!) */}
      <div className="absolute inset-0 bg-[conic-gradient(from_0deg,#b8d3ff,#dec4ff,#ffb2d9,#ffcca8,#fbffb2,#b2ffc5,#b8d3ff)] opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500 animate-[spin_4s_linear_infinite]" />

      {/* 카드 본체 */}
      <div className="relative h-full flex flex-col space-y-4 rounded-[31px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl p-8 z-10 transition-colors duration-500">
        <div className="flex items-center justify-between">
          <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
            {icon}
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
            {tag}
          </span>
        </div>

        <div className="space-y-2 text-left text-zinc-900 dark:text-zinc-100">
          <h3 className="text-xl font-black group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {title}
          </h3>
          <p className="text-sm leading-relaxed opacity-70 font-medium break-keep">
            {desc}
          </p>
        </div>

        <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
          <div className="text-blue-500">➜</div>
        </div>
      </div>
    </Link>
  );
}
