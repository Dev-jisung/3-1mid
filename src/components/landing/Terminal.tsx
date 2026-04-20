"use client";

import React, { useState, useEffect } from "react";

export function Terminal() {
  const [step, setStep] = useState(0);
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [displayText, setDisplayText] = useState("");

  const cmd1 = "whoami";
  const cmd2 = "cat vision.txt";
  const visionMsg = "나만의 지식 체계를 구축합니다.";

  useEffect(() => {
    // 1.3배 빠른 시퀀스 제어 (기존 시간 / 1.3)
    const runAnimation = async () => {
      // 1. whoami 타이핑 (약 380ms 대기)
      await new Promise((res) => setTimeout(res, 380));
      setStep(1);
      for (let i = 0; i <= cmd1.length; i++) {
        setText1(cmd1.slice(0, i));
        await new Promise((res) => setTimeout(res, 75)); // 속도 UP
      }

      // 2. 이름 & 뱃지 노출
      await new Promise((res) => setTimeout(res, 300));
      setStep(2);

      // 3. cat vision.txt 타이핑
      await new Promise((res) => setTimeout(res, 460));
      setStep(3);
      for (let i = 0; i <= cmd2.length; i++) {
        setText2(cmd2.slice(0, i));
        await new Promise((res) => setTimeout(res, 60)); // 속도 UP
      }

      // 4. 비전 메시지 타이핑 시작
      await new Promise((res) => setTimeout(res, 300));
      setStep(4);
      for (let i = 0; i <= visionMsg.length; i++) {
        setDisplayText(visionMsg.slice(0, i));
        await new Promise((res) => setTimeout(res, 50)); // 속도 UP
      }

      // 5. 최종 커서 깜빡임
      await new Promise((res) => setTimeout(res, 150));
      setStep(5);
    };

    runAnimation();
  }, []);

  // "지식 체계" 부분에만 파란색 포인트를 주기 위한 렌더링 함수
  const renderVisionText = (text: string) => {
    const target = "지식 체계";
    if (text.includes(target)) {
      const parts = text.split(target);
      return (
        <>
          {parts[0]}
          <span className="text-blue-600 dark:text-blue-400">{target}</span>
          {parts[1]}
        </>
      );
    }
    return text;
  };

  return (
    <div className="flex-1 w-full max-w-2xl font-mono">
      <div className="rounded-3xl border border-white/40 dark:border-white/10 bg-white/20 dark:bg-white/5 backdrop-blur-2xl overflow-hidden shadow-2xl transition-all duration-700 ease-in-out flex flex-col min-h-[120px]">
        {/* 상단 바 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20 dark:border-white/5 bg-white/20 dark:bg-white/5 text-[10px] font-bold text-zinc-500">
          <div className="flex gap-2">
            <div className="w-3.5 h-3.5 rounded-full bg-[#FF5F56]" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E]" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="uppercase tracking-[0.2em] italic">
            jisung@wiki:~
          </span>
          <div className="w-10" />
        </div>

        <div className="p-8 md:p-10 text-left space-y-6 flex-1 flex flex-col justify-center overflow-hidden">
          {/* 단계 1: whoami */}
          <div className="space-y-3">
            <div className="flex gap-3 text-base text-zinc-400 italic font-mono">
              <span className="text-blue-500 font-bold font-sans">➜</span>
              <span>~</span>
              <span className="text-emerald-500">{text1}</span>
              {step === 1 && (
                <span className="w-2 h-5 bg-blue-500 animate-pulse" />
              )}
            </div>

            {/* 단계 2: 이름 & 뱃지 */}
            {step >= 2 && (
              <div className="flex items-center gap-4 ml-6 font-sans animate-in fade-in slide-in-from-left-4 duration-500">
                <span className="text-zinc-900 dark:text-zinc-100 font-black text-2xl md:text-3xl tracking-tight italic">
                  Jisung Hwang
                </span>
                <div className="px-3 py-1 text-[10px] font-black uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 rounded-full leading-none translate-y-[1px]">
                  Student
                </div>
              </div>
            )}
          </div>

          {/* 단계 3: cat vision.txt */}
          {step >= 3 && (
            <div className="space-y-3 animate-in fade-in duration-500">
              <div className="flex gap-3 text-base text-zinc-400 italic font-mono">
                <span className="text-blue-500 font-bold font-sans tracking-normal">
                  ➜
                </span>
                <span>~</span>
                <span className="text-emerald-500">{text2}</span>
                {step === 3 && (
                  <span className="w-2 h-5 bg-blue-500 animate-pulse" />
                )}
              </div>

              {/* 단계 4: 비전 메시지 (포인트 컬러 적용) */}
              {step >= 4 && (
                <div className="text-2xl md:text-3xl font-black ml-6 leading-tight tracking-tighter bg-clip-text text-transparent bg-linear-to-r from-zinc-900 via-zinc-600 to-zinc-400 dark:from-white dark:via-zinc-300 dark:to-zinc-500 font-sans animate-in fade-in slide-in-from-top-2 duration-700">
                  배움의 기록을 넘어 <br />
                  <span className="text-zinc-900 dark:text-zinc-100 italic">
                    {renderVisionText(displayText)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 단계 5: 최종 커서 */}
          {step >= 5 && (
            <div className="flex gap-3 text-base pt-2 italic animate-in fade-in duration-300 font-mono">
              <span className="text-blue-500 font-bold font-sans">➜</span>
              <span className="text-emerald-500">~</span>
              <span className="animate-pulse bg-blue-500 w-3 h-7 inline-block align-middle shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
