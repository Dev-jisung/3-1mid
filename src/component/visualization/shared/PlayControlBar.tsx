"use client";

import React from "react";
import { Play, Pause, RotateCcw, FastForward, Rewind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface PlayControlBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  className?: string;
}

/**
 * Type C (Animated) 시각화에서 재생 제어 및 속도 조절을 위한 컴포넌트
 */
export const PlayControlBar = ({
  isPlaying,
  onTogglePlay,
  onReset,
  speed,
  onSpeedChange,
  className,
}: PlayControlBarProps) => {
  return (
    <div className={cn("flex items-center gap-6 px-6 py-3 bg-secondary/30 backdrop-blur-md rounded-xl border border-border shadow-lg", className)}>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onReset} className="hover:bg-primary/10">
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button variant="default" size="icon" onClick={onTogglePlay} className="w-10 h-10 rounded-full shadow-md">
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </Button>
      </div>

      <div className="flex-1 flex items-center gap-4">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Speed</span>
        <Slider
          value={[speed]}
          min={0.5}
          max={2.0}
          step={0.1}
          onValueChange={(val) => onSpeedChange(val[0])}
          className="flex-1"
        />
        <span className="text-xs font-mono font-bold w-8 text-right text-primary">{speed.toFixed(1)}x</span>
      </div>
    </div>
  );
};
