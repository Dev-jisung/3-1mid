"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

/**
 * Type B (Step-by-Step) 시각화에서 단계를 표시하는 컴포넌트
 */
export const StepIndicator = ({
  currentStep,
  totalSteps,
  className,
}: StepIndicatorProps) => {
  return (
    <div className={cn("flex items-center gap-2 px-4 py-2 bg-secondary/50 rounded-full border border-border", className)}>
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step</span>
      <div className="flex gap-1.5">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              i < currentStep ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
      <span className="text-sm font-mono font-bold text-foreground ml-1">
        {String(currentStep).padStart(2, '0')}/{String(totalSteps).padStart(2, '0')}
      </span>
    </div>
  );
};
