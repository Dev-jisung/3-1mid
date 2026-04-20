"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    /* 변경 포인트:
       1. fixed bottom-8 right-8: 화면 우측 하단에 고정합니다.
       2. z-[100]: 모든 요소보다 위에 오도록 설정합니다.
       3. hover:scale-105: 마우스를 올렸을 때 살짝 커지는 효과를 주어 가독성을 높였습니다.
    */
    <div className="fixed bottom-8 right-8 flex items-center gap-2 p-1 bg-white/60 dark:bg-zinc-800/60 backdrop-blur-xl border border-zinc-200/50 dark:border-white/10 rounded-full shadow-2xl z-[100] transition-all duration-300 hover:scale-105 group">
      <div className="hidden sm:block pl-4 pr-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 border-r border-zinc-200/50 dark:border-white/10 mr-1">
        {theme === "dark" ? "Dark" : "Light"}
      </div>
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme("light")}
          className={`h-9 w-9 rounded-full transition-all duration-300 ${
            theme === "light"
              ? "bg-white shadow-md text-orange-500 scale-110"
              : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          }`}
        >
          <Sun className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme("dark")}
          className={`h-9 w-9 rounded-full transition-all duration-300 ${
            theme === "dark"
              ? "bg-zinc-700 shadow-md text-blue-400 scale-110"
              : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          }`}
        >
          <Moon className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
