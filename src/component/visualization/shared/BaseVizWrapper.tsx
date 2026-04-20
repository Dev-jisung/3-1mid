"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BaseVizWrapperProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
}

/**
 * 모든 시각화 컴포넌트의 일관된 레이아웃을 위한 HOC
 * 1280px 고정 폭과 중앙 정렬, 표준화된 배경 및 테두리를 제공합니다.
 */
export const BaseVizWrapper = ({
  children,
  className,
  title,
  description,
}: BaseVizWrapperProps) => {
  return (
    <div className="w-full py-8 flex flex-col items-center justify-center bg-background/50 rounded-xl border border-border shadow-sm my-8 overflow-hidden">
      <div className="max-w-[1280px] w-full px-6 flex flex-col gap-4">
        {(title || description) && (
          <div className="flex flex-col gap-1 mb-2">
            {title && <h4 className="text-xl font-bold text-foreground">{title}</h4>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        )}
        <div className={cn("w-full h-full min-h-[400px] relative overflow-hidden bg-background rounded-lg border border-border/50", className)}>
          {children}
        </div>
      </div>
    </div>
  );
};
