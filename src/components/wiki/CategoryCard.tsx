// src/components/wiki/CategoryCard.tsx
import React from "react";
import Link from "next/link";

interface CategoryCardProps {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string; // 예: "group-hover:shadow-blue-500/20"
}

export const CategoryCard = ({
  href,
  title,
  description,
  icon,
  colorClass,
}: CategoryCardProps) => {
  return (
    <Link
      href={href}
      className={`group relative p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 hover:-translate-y-2 shadow-sm ${colorClass} hover:shadow-2xl`}
    >
      <div className="mb-4 p-3 inline-block rounded-xl bg-zinc-100 dark:bg-zinc-800 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h2 className="text-xl font-bold mb-2 text-zinc-900 dark:text-zinc-100 uppercase tracking-tight">
        {title}
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-sm">
        {description}
      </p>
      <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-zinc-400 dark:text-zinc-600">→</span>
      </div>
    </Link>
  );
};
