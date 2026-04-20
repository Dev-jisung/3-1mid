"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Cpu, Code, Database } from "lucide-react";

const SKILLS = {
  Programming: [
    { name: "C", slug: "c" },
    { name: "C++", slug: "cplusplus" },
    { name: "Python", slug: "python" },
    { name: "Rust", slug: "rust" },
    { name: "Java", slug: "openjdk" },
    { name: "JavaScript", slug: "javascript" },
    { name: "TypeScript", slug: "typescript" },
    { name: "Go", slug: "go" },
    { name: "Kotlin", slug: "kotlin" },
    { name: "Swift", slug: "swift" },
    { name: "PHP", slug: "php" },
    { name: "Ruby", slug: "ruby" },
    { name: "Dart", slug: "dart" },
    { name: "Zig", slug: "zig" },
    { name: "Scala", slug: "scala" },
    { name: "Haskell", slug: "haskell" },
    { name: "Lua", slug: "lua" },
    { name: "Fortran", slug: "fortran" },
    { name: "Assembly", slug: "webassembly" },
    { name: "SQL", slug: "mysql" },
  ],
  Frontend: [
    { name: "Next.js", slug: "nextdotjs" },
    { name: "React", slug: "react" },
    { name: "TypeScript", slug: "typescript" },
    { name: "Tailwind", slug: "tailwindcss" },
  ],
  Backend: [
    { name: "Node.js", slug: "nodedotjs" },
    { name: "PostgreSQL", slug: "postgresql" },
    { name: "Prisma", slug: "prisma" },
  ],
  "ML-DL": [
    { name: "PyTorch", slug: "pytorch" },
    { name: "TensorFlow", slug: "tensorflow" },
    { name: "Scikit-Learn", slug: "scikitlearn" },
  ],
  CS: [
    { name: "OS", slug: "linux" },
    { name: "Network", slug: "wireshark" },
    { name: "Algorithm", slug: "codepen" },
  ],
  Other: [
    { name: "Git", slug: "git" },
    { name: "Vercel", slug: "vercel" },
    { name: "Docker", slug: "docker" },
    { name: "Unity", slug: "unity" },
  ],
};
export function TechStack() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] =
    useState<keyof typeof SKILLS>("Programming");

  const capitalize = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  return (
    <div className="w-full lg:w-[350px] shrink-0">
      {/* 지성님이 수정한 h-[396px] 높이 유지 [cite: 2026-03-03] */}
      <div className="rounded-3xl border border-white/40 dark:border-white/10 bg-white/20 dark:bg-white/5 backdrop-blur-3xl p-6 shadow-2xl flex flex-col h-[396px] transition-all duration-500">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-500 animate-pulse" /> Tech Stack
          </h3>
        </div>

        {/* 🔄 상단 카테고리 영역: 3줄(약 100px) 이상일 때 페이드 효과 [cite: 2026-03-03] */}
        <nav
          className="flex flex-wrap gap-2 mb-4 shrink-0 overflow-y-auto no-scrollbar max-h-[100px] pb-4"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 60%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 60%, transparent 100%)",
          }}
        >
          {Object.keys(SKILLS).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat as any)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                activeTab === cat
                  ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-300 shadow-lg scale-105"
                  : "bg-zinc-200/30 dark:bg-white/5 text-zinc-500 hover:bg-white/50 dark:hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* 🔄 하단 뱃지 영역: 기존 페이드 효과 유지 [cite: 2026-03-03] */}
        <div
          className="flex flex-wrap gap-2.5 content-start flex-1 overflow-y-auto no-scrollbar pr-1 animate-in fade-in zoom-in-95 duration-500"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 70%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 70%, transparent 100%)",
          }}
        >
          {SKILLS[activeTab].map((skill) => (
            <div
              key={skill.name}
              className="flex items-center gap-3 px-4 py-2.5 rounded-[18px] bg-white/60 dark:bg-zinc-800/40 border border-white/50 dark:border-zinc-700/50 shadow-sm group hover:border-blue-500/50 hover:bg-white dark:hover:bg-zinc-800 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="w-5 h-5 flex items-center justify-center transition-transform group-hover:scale-110">
                <img
                  src={`https://cdn.simpleicons.org/${skill.slug}/${theme === "dark" && (skill.slug === "nextdotjs" || skill.slug === "rust" || skill.slug === "codepen" || skill.slug === "unity" || skill.slug === "vercel") ? "white" : "default"}`}
                  alt={skill.name}
                  className="w-full h-full object-contain opacity-80 group-hover:opacity-100"
                />
              </div>
              <span className="text-[12px] font-bold text-zinc-900 dark:text-zinc-100">
                {capitalize(skill.name)}
              </span>
            </div>
          ))}
          <div className="w-full h-12 shrink-0" />
        </div>

        {/* 하단 데코레이션 [cite: 2026-03-03] */}
        <div className="mt-4 pt-4 flex items-center justify-between border-t border-white/20 shrink-0 group/deco">
          <Code
            size={16}
            className="text-zinc-400 group-hover/deco:text-blue-500 transition-colors duration-300"
          />
          <div className="h-px flex-1 mx-6 relative overflow-hidden rounded-full">
            <div className="absolute inset-0 bg-zinc-300 dark:bg-zinc-600 opacity-50" />
            <div className="absolute inset-0 opacity-0 group-hover/deco:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-[#b8d3ff] via-[#ffb2d9] via-[#fbffb2] to-[#b8d3ff] bg-[length:200%_100%] animate-rainbow-flow" />
            <div className="absolute inset-0 opacity-0 group-hover/deco:opacity-50 blur-sm bg-gradient-to-r from-[#b8d3ff] via-[#ffb2d9] via-[#fbffb2] to-[#b8d3ff] transition-opacity duration-500" />
          </div>
          <Database
            size={16}
            className="text-zinc-400 group-hover/deco:text-purple-500 transition-colors duration-300"
          />
        </div>
      </div>
    </div>
  );
}
