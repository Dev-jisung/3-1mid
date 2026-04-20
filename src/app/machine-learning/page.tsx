

"use client";

import React from "react";
import {
  Brain,
  Target,
  Zap,
  Boxes,
  Eye,
  ShieldCheck,
  Binary,
} from "lucide-react";
import { SubjectLayout } from "@/src/components/wiki/SubjectLayout";
import { RoadmapItem } from "@/src/components/wiki/RoadmapItem";

// 머신러닝 커리큘럼 데이터 (6개 카테고리)
const mlData = [
  {
    id: "supervised",
    title: "1. 지도 학습 (Supervised)",
    desc: "입력 피처와 목표 변수(정답)의 쌍을 통해 관계를 모델링합니다. 레이블된 데이터를 기반으로 새로운 데이터를 예측합니다.",
    keywords: "Classification, Regression",
    href: "/machine-learning/supervised",
    icon: <Target className="w-5 h-5 text-blue-500" />,
    borderColorClass:
      "group-hover:border-blue-400 group-hover:shadow-blue-500/20",
    badgeClass: "bg-blue-50 text-blue-600",
  },
  {
    id: "unsupervised",
    title: "2. 비지도 학습 (Unsupervised)",
    desc: "정답 없이 입력 피처만으로 데이터의 분포와 패턴을 탐험합니다. 군집화와 차원 축소를 통해 인사이트를 도출합니다.",
    keywords: "Clustering, PCA, t-SNE",
    href: "/machine-learning/unsupervised",
    icon: <Boxes className="w-5 h-5 text-emerald-500" />,
    borderColorClass:
      "group-hover:border-emerald-400 group-hover:shadow-emerald-500/20",
    badgeClass: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "reinforcement",
    title: "3. 강화 학습 (Reinforcement)",
    desc: "에이전트가 주어진 환경에서 보상을 최대화하기 위해 행동 순서를 최적화합니다. 순차적 보상 문제를 해결합니다.",
    keywords: "Agent, Policy, Reward",
    href: "/machine-learning/reinforcement",
    icon: <Zap className="w-5 h-5 text-orange-500" />,
    borderColorClass:
      "group-hover:border-orange-400 group-hover:shadow-orange-500/20",
    badgeClass: "bg-orange-50 text-orange-600",
  },
  {
    id: "semi-supervised",
    title: "4. 준지도 학습 (Semi-supervised)",
    desc: "레이블이 일부만 있는 데이터를 다루는 기법입니다. 구글 포토와 같이 대량의 미분류 데이터 활용 시 효과적입니다.",
    keywords: "Limited Labels, Google Photos",
    href: "/machine-learning/semi-supervised",
    icon: <Eye className="w-5 h-5 text-purple-500" />,
    borderColorClass:
      "group-hover:border-purple-400 group-hover:shadow-purple-500/20",
    badgeClass: "bg-purple-50 text-purple-600",
  },
  {
    id: "self-supervised",
    title: "5. 자기지도 학습 (Self-supervised)",
    desc: "레이블 없는 데이터셋에서 스스로 레이블을 생성합니다. 이미지 마스킹 후 복원하는 등의 방식으로 학습합니다.",
    keywords: "Auto-labeling, Masking",
    href: "/machine-learning/self-supervised",
    icon: <Binary className="w-5 h-5 text-sky-500" />,
    borderColorClass:
      "group-hover:border-sky-400 group-hover:shadow-sky-500/20",
    badgeClass: "bg-sky-50 text-sky-600",
  },
  {
    id: "model-hierarchy",
    title: "6. 모델 계층 구조",
    desc: "선형 모델, 트리 모델부터 신경망까지 머신러닝 모델의 체계적인 계층 구조를 이해하고 선택 기준을 학습합니다.",
    keywords: "Decision Tree, Random Forest, SVM",
    href: "/machine-learning/hierarchy",
    icon: <ShieldCheck className="w-5 h-5 text-red-500" />,
    borderColorClass:
      "group-hover:border-red-400 group-hover:shadow-red-500/20",
    badgeClass: "bg-red-50 text-red-600",
  },
];

export default function MachineLearningLandingPage() {
  return (
    <SubjectLayout
      title="Machine Learning"
      description="데이터에서 인과관계와 상관관계를 모델링하여 새로운 패러다임의 알고리즘을 추정하고 구현하는 과정을 학습합니다."
      headerIcon={<Brain className="w-10 h-10 text-indigo-600" />}
      getStartedHref="/machine-learning/introduction"
      whyTitle="머신러닝은 왜 필요한가요?"
      whyContents={[
        "패러다임의 전환: 입력과 알고리즘으로 결과물을 얻던 고전적 프로그램의 한계를 넘어, 데이터로부터 알고리즘 자체를 추정하는 새로운 패러다임입니다.",
        "학습 다양성: 지도, 비지도, 강화 학습뿐만 아니라 준지도, 자기지도 학습 등 문제의 성격에 맞는 다양한 방법론을 제공합니다.",
      ]}
    >
      <div className="grid gap-4">
        {mlData.map((item) => (
          <RoadmapItem
            key={item.id}
            href={item.href}
            title={item.title}
            description={item.desc}
            keywords={item.keywords}
            icon={item.icon}
            borderColorClass={item.borderColorClass}
            badgeClass={item.badgeClass}
          />
        ))}
      </div>
    </SubjectLayout>
  );
}
