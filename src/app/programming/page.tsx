"use client";

import React from "react";
import { Code2, Braces, Terminal, Globe, Cpu } from "lucide-react";
import { CategoryLayout } from "@/src/components/wiki/CategoryLayout";
import { CategoryCard } from "@/src/components/wiki/CategoryCard";

const programmingData = [
  {
    id: "nextjs",
    title: "Next.js",
    desc: "App Router, SSR, SEO 최적화 등 현대적인 웹 프레임워크 활용법을 정리합니다.",
    icon: <Globe className="w-8 h-8 text-sky-500" />,
    color: "group-hover:shadow-sky-500/20",
  },
  {
    id: "typescript",
    title: "TypeScript",
    desc: "강력한 타입 시스템을 활용하여 안정적인 자바스크립트 코드를 작성하는 법을 학습합니다.",
    icon: <Braces className="w-8 h-8 text-blue-600" />,
    color: "group-hover:shadow-blue-600/20",
  },
  {
    id: "rust",
    title: "Rust",
    desc: "메모리 안전성과 고성능을 동시에 잡는 시스템 프로그래밍 언어의 핵심을 기록합니다.",
    icon: <Cpu className="w-8 h-8 text-orange-600" />,
    color: "group-hover:shadow-orange-600/20",
  },
  {
    id: "python",
    title: "Python",
    desc: "데이터 분석부터 자동화까지, 파이썬의 생산적인 문법과 라이브러리를 정리합니다.",
    icon: <Terminal className="w-8 h-8 text-yellow-500" />,
    color: "group-hover:shadow-yellow-500/20",
  },
];

export default function ProgrammingPage() {
  return (
    <CategoryLayout
      title="Programming"
      description="도구를 넘어 예술로, 코드에 대한 깊은 이해를 기록합니다."
    >
      {programmingData.map((item) => (
        <CategoryCard
          key={item.id}
          href={`/programming/${item.id}`}
          title={item.title}
          description={item.desc}
          icon={item.icon}
          colorClass={item.color}
        />
      ))}
    </CategoryLayout>
  );
}
