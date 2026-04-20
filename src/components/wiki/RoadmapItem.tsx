"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface RoadmapItemProps {
  href: string;
  title: string;
  description: string;
  keywords: string;
  icon: React.ReactNode;
  borderColorClass: string; // 예: "group-hover:border-blue-400 group-hover:shadow-blue-500/20"
  badgeClass: string; // 예: "bg-blue-50 text-blue-600"
}

export function RoadmapItem({
  href,
  title,
  description,
  keywords,
  icon,
  borderColorClass,
  badgeClass,
}: RoadmapItemProps) {
  return (
    <div className="relative pl-10 md:pl-16 group">
      {/* 타임라인 동그라미 아이콘 */}
      <div className="absolute -left-[22px] top-1 w-10 h-10 rounded-full bg-white border-4 border-slate-100 flex items-center justify-center shadow-sm transition-all duration-300 z-10 group-hover:scale-110">
        {icon}
      </div>

      {/* 클릭 가능한 카드 콘텐츠 */}
      <Link
        href={href}
        className={`block bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 transition-all duration-300 group-hover:-translate-y-1 ${borderColorClass}`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-slate-800">{title}</h3>
          </div>
          <div className="flex items-center gap-4">
            <div
              className={`text-xs font-bold px-3 py-1.5 rounded-full w-fit ${badgeClass}`}
            >
              {keywords}
            </div>
            {/* 호버 시 우측으로 살짝 이동하는 화살표 아이콘 */}
            <ArrowRight className="w-5 h-5 text-slate-300 transition-transform group-hover:text-slate-600 group-hover:translate-x-1 hidden md:block" />
          </div>
        </div>
        <p className="text-slate-600 text-base leading-relaxed">
          {description}
        </p>
      </Link>
    </div>
  );
}
