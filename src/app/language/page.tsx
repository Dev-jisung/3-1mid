"use client";

import React from "react";
import {
  Languages, // 전체 언어 아이콘
  Type, // 영어 관련 (Typography)
  ScrollText, // 일본어 관련 (문서/서체 느낌)
} from "lucide-react";
import { CategoryLayout } from "@/src/components/wiki/CategoryLayout";
import { CategoryCard } from "@/src/components/wiki/CategoryCard";

const languageData = [
  {
    id: "english",
    title: "English",
    desc: "기술 문서 독해력 향상과 자연스러운 회화를 위한 필수 구문 및 어휘를 정리합니다.",
    icon: <Type className="w-8 h-8 text-blue-400" />,
    color: "group-hover:shadow-blue-400/20",
  },
  {
    id: "japanese",
    title: "Japanese",
    desc: "기초 문법부터 일상 회화, 그리고 일본 IT 용어까지 단계별 학습 내용을 기록합니다.",
    icon: <ScrollText className="w-8 h-8 text-red-400" />,
    color: "group-hover:shadow-red-400/20",
  },
];

export default function LanguagePage() {
  return (
    <CategoryLayout
      title="Language Study"
      description="더 넓은 세상을 만나기 위한 언어 학습 기록입니다."
    >
      {languageData.map((item) => (
        <CategoryCard
          key={item.id}
          href={`/language/${item.id}`} // 이제 /app/[...mdxPage]가 있으니 /language/english로 바로 연결됩니다.
          title={item.title}
          description={item.desc}
          icon={item.icon}
          colorClass={item.color}
        />
      ))}
    </CategoryLayout>
  );
}
