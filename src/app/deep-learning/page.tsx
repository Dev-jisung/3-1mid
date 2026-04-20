"use client";

import React from "react";
import { Brain, Network, Eye, Layers } from "lucide-react";
import { CategoryLayout } from "@/src/components/wiki/CategoryLayout";
import { CategoryCard } from "@/src/components/wiki/CategoryCard";

const dlData = [
  {
    id: "pytorch",
    title: "PyTorch",
    desc: "동적 그래프 생성과 텐서 연산을 활용한 딥러닝 모델 구현법을 기록합니다.",
    icon: <Layers className="w-8 h-8 text-orange-500" />,
    color: "group-hover:shadow-orange-500/20",
  },
  {
    id: "neural-networks",
    title: "Neural Networks",
    desc: "역전파(Backpropagation)부터 옵티마이저까지 인공 신경망의 내부 구조를 파고듭니다.",
    icon: <Network className="w-8 h-8 text-indigo-400" />,
    color: "group-hover:shadow-indigo-400/20",
  },
  {
    id: "computer-vision",
    title: "Computer Vision",
    desc: "CNN과 Transformer를 활용한 이미지 인식 및 객체 검출 기술을 학습합니다.",
    icon: <Eye className="w-8 h-8 text-rose-500" />,
    color: "group-hover:shadow-rose-500/20",
  },
];

export default function DLPage() {
  return (
    <CategoryLayout
      title="Deep Learning"
      description="뇌의 뉴런을 모방한 복잡한 인공 신경망의 세계를 탐구합니다."
    >
      {dlData.map((item) => (
        <CategoryCard
          key={item.id}
          href={`/deep-learning/${item.id}`}
          title={item.title}
          description={item.desc}
          icon={item.icon}
          colorClass={item.color}
        />
      ))}
    </CategoryLayout>
  );
}
