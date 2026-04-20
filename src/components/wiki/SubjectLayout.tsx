"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Activity } from "lucide-react";

interface SubjectLayoutProps {
  title: string;
  description: string;
  headerIcon: React.ReactNode;
  getStartedHref: string;
  whyTitle: string;
  whyContents: React.ReactNode[];
  children: React.ReactNode; // 로드맵 등 하위 콘텐츠
}

export function SubjectLayout({
  title,
  description,
  headerIcon,
  getStartedHref,
  whyTitle,
  whyContents,
  children,
}: SubjectLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-20 break-keep">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-6 max-w-5xl mx-auto text-center space-y-8 overflow-hidden">
        {/* 은은한 배경 패턴 (Tailwind 트릭) */}
        <div className="absolute inset-0 -z-10 h-full w-full bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl mb-4 shadow-sm border border-slate-100">
          {headerIcon}
        </div>

        {/* 그라데이션 텍스트 적용 */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 leading-tight">
          {title}
        </h1>

        <p className="text-lg md:text-xl text-slate-600 max-w-xl mx-auto leading-relaxed">
          {description}
        </p>
        <div className="pt-6">
          <Link
            href={getStartedHref}
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all bg-blue-600 rounded-full hover:bg-blue-700 hover:scale-105 shadow-lg hover:shadow-blue-500/30"
          >
            Get Started
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>

      {/* Why Learn Section */}
      <section className="py-12 px-6 max-w-5xl mx-auto">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
            <Activity className="w-7 h-7 md:w-8 md:h-8 text-emerald-500 flex-shrink-0" />
            {whyTitle}
          </h2>
          <div className="space-y-6 text-base md:text-lg text-slate-600 leading-loose">
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              {whyContents.map((content, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex-shrink-0 mt-1">
                    {/* 체크 아이콘 추가 */}
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      ✓
                    </div>
                  </div>
                  <p className="text-base text-slate-600 leading-relaxed">
                    {content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum / Roadmap Section */}
      <section className="py-16 px-6 max-w-4xl mx-auto space-y-12">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Learning Roadmap
          </h2>
          <p className="text-slate-500 text-lg">
            위에서부터 아래로 순차적으로 핵심 개념을 파고듭니다.
          </p>
        </div>

        {/* 타임라인 컨테이너 */}
        <div className="relative border-l-4 border-slate-200 ml-4 md:ml-8 space-y-12 pb-8">
          {children}
        </div>
      </section>
    </div>
  );
}
