"use client";

import React from "react";
import { Calculator, Binary, FunctionSquare, Shapes } from "lucide-react";
import { CategoryLayout } from "@/src/components/wiki/CategoryLayout";
import { CategoryCard } from "@/src/components/wiki/CategoryCard";

const mathData = [
  {
    id: "discrete-math",
    title: "Discrete Math",
    desc: "집합론, 명제 논리, 그래프 이론 등 컴퓨터 과학의 논리적 토대를 정리합니다.",
    icon: <Binary className="w-8 h-8 text-orange-400" />,
    color: "group-hover:shadow-orange-400/20",
  },
  {
    id: "linear-algebra",
    title: "Linear Algebra",
    desc: "벡터, 행렬, 고유값 등 그래픽스와 딥러닝에 필수적인 선형대수를 다룹니다.",
    icon: <Shapes className="w-8 h-8 text-emerald-400" />,
    color: "group-hover:shadow-emerald-400/20",
  },
  {
    id: "calculus",
    title: "Calculus",
    desc: "미분과 적분을 통해 딥러닝의 최적화 알고리즘(경사하강법)의 원리를 이해합니다.",
    icon: <FunctionSquare className="w-8 h-8 text-amber-500" />,
    color: "group-hover:shadow-amber-500/20",
  },
];

export default function MathPage() {
  return (
    <CategoryLayout
      title="Mathematics"
      description="복잡한 알고리즘 이면의 순수한 논리를 기록합니다."
    >
      {mathData.map((item) => (
        <CategoryCard
          key={item.id}
          href={`/math/${item.id}`}
          title={item.title}
          description={item.desc}
          icon={item.icon}
          colorClass={item.color}
        />
      ))}
    </CategoryLayout>
  );
}
