// src/components/wiki/CategoryLayout.tsx
import React from "react";

interface CategoryLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const CategoryLayout = ({
  title,
  description,
  children,
}: CategoryLayoutProps) => {
  return (
    <div className="relative flex flex-col items-center min-h-screen pt-24 pb-20 px-6 bg-white dark:bg-zinc-950 transition-colors duration-500">
      {/* 🌊 배경 애니메이션 */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
      </div>

      {/* 헤더 */}
      <div className="max-w-4xl w-full mb-16 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent">
          {title}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg">
          {description}
        </p>
      </div>

      {/* 카드들이 들어갈 그리드 구역 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
        {children}
      </div>
    </div>
  );
};
