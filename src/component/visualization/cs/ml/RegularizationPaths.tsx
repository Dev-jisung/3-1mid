// path: src/components/visualization/ml/RegularizationPaths.tsx
"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BoxSelect, CircleDashed } from 'lucide-react';

export default function RegularizationPaths() {
  const [lambda, setLambda] = useState(1);
  const [regType, setRegType] = useState<'l1' | 'l2'>('l1');

  // MSE Contour setup (simulated ellipses)
  // Let MSE center be at (6, 5)
  const mseCenter = { px: 6, py: 5 };
  
  // The contour levels
  const contourLevels = [1, 2, 3, 4, 5, 6, 7, 8];

  // Helper to draw L1 (diamond) or L2 (circle) bounds
  // lambda represents the size constraints t, where loss is min J(w) s.t. ||w|| <= t
  // higher lambda = smaller t
  const constraintRadius = Math.max(0.5, 6 - lambda); 

  const viewBoxSize = 10;
  const centerScale = 1;

  // Render L1 Diamond path
  const l1Points = `${constraintRadius},0 0,${constraintRadius} -${constraintRadius},0 0,-${constraintRadius}`;

  return (
    <div className="w-full max-w-3xl mx-auto my-8 p-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl text-slate-200 font-sans">
      <div className="flex flex-col md:flex-row gap-6 mb-6">
        <div className="flex-1">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-2 text-slate-100">
            {regType === 'l1' ? <BoxSelect className="text-pink-400" /> : <CircleDashed className="text-teal-400" />}
            {regType === 'l1' ? 'L1 규제 (Lasso)' : 'L2 규제 (Ridge)'} 기하학적 해석
          </h3>
          <p className="text-sm text-slate-400">
            손실 함수의 등고선(회색 타원)과 패널티 항의 제약 조건(다각형/원)이 만나는 점이 최적의 파라미터가 됩니다.
          </p>
        </div>
        
        <div className="flex space-x-2 bg-slate-950 p-1 rounded-lg">
          <button
            onClick={() => setRegType('l1')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${regType === 'l1' ? 'bg-pink-500/20 text-pink-300 font-medium' : 'text-slate-400 hover:text-slate-200'}`}
          >
            L1 (Lasso)
          </button>
          <button
            onClick={() => setRegType('l2')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${regType === 'l2' ? 'bg-teal-500/20 text-teal-300 font-medium' : 'text-slate-400 hover:text-slate-200'}`}
          >
            L2 (Ridge)
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className="relative aspect-square w-full max-w-sm mx-auto bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <svg viewBox="-3 -3 12 12" className="w-full h-full">
            {/* Axes */}
            <line x1="-3" y1="0" x2="9" y2="0" stroke="#475569" strokeWidth="0.05" />
            <line x1="0" y1="-3" x2="0" y2="9" stroke="#475569" strokeWidth="0.05" />
            
            <text x="8.5" y="-0.2" fill="#64748b" fontSize="0.4">w₁</text>
            <text x="-0.5" y="8.5" fill="#64748b" fontSize="0.4">w₂</text>

            {/* MSE Initial Center (Without Regularization) */}
            <circle cx={mseCenter.px} cy={mseCenter.py} r="0.1" fill="#ef4444" />
            <text x={mseCenter.px + 0.3} y={mseCenter.py + 0.2} fill="#ef4444" fontSize="0.4" fontWeight="bold">Ordinary Least Squares</text>

            {/* MSE Contours */}
            {contourLevels.map((level, i) => (
               <ellipse
                 key={i}
                 cx={mseCenter.px}
                 cy={mseCenter.py}
                 rx={level * 1.5}
                 ry={level * 0.9}
                 fill="none"
                 stroke="#334155"
                 strokeWidth="0.04"
                 transform={`rotate(-30 ${mseCenter.px} ${mseCenter.py})`}
                 opacity={1 - (i * 0.1)}
               />
            ))}

            {/* Regularization Constraint Area */}
            <g transform="translate(0, 0)">
              {regType === 'l1' ? (
                <motion.polygon
                  points={l1Points}
                  fill="rgba(244, 114, 182, 0.2)"
                  stroke="#f472b6"
                  strokeWidth="0.08"
                  initial={false}
                  animate={{ points: l1Points }}
                  transition={{ type: "spring", bounce: 0.1 }}
                />
              ) : (
                <motion.circle
                  cx="0"
                  cy="0"
                  fill="rgba(45, 212, 191, 0.2)"
                  stroke="#2dd4bf"
                  strokeWidth="0.08"
                  initial={false}
                  animate={{ r: constraintRadius }}
                  transition={{ type: "spring", bounce: 0.1 }}
                />
              )}
            </g>

            {/* Intersection Point (Approximation for visuals) */}
            {/* The contour and constraint touching point */}
            <motion.circle
              fill={regType === 'l1' ? '#f472b6' : '#2dd4bf'}
              initial={false}
              animate={{ 
                cx: regType === 'l1' ? 0 : 0.4 * constraintRadius, // L1 often hits the axis
                cy: regType === 'l1' ? constraintRadius : 0.9 * constraintRadius, 
                r: 0.2 
              }}
              transition={{ type: "spring", bounce: 0.1 }}
            />
          </svg>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800">
            <label className="text-sm font-medium text-slate-300 flex justify-between items-center mb-4">
              <span>규제 강도 ($\lambda$)</span>
              <span className="bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono text-xs">{lambda.toFixed(1)}</span>
            </label>
            <input 
              type="range" min="0" max="5.5" step="0.1" 
              value={lambda} 
              onChange={(e) => setLambda(parseFloat(e.target.value))}
              className={`w-full appearance-none h-1.5 outline-none rounded-lg cursor-pointer ${regType === 'l1' ? 'accent-pink-500 bg-pink-900/30' : 'accent-teal-500 bg-teal-900/30'}`} 
            />
            <p className="text-xs text-slate-500 mt-4 leading-relaxed">
              $\lambda$ 가 커질수록 제약 조건의 영역 $t$ (다각형 또는 원의 크기)가 작아지며, 파라미터가 원점에 가깝게 축소(Shrinkage)됩니다.
            </p>
          </div>

          <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800">
            <h4 className="text-sm font-bold text-slate-200 mb-2">학습 파라미터의 위치 (최적해)</h4>
            <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
              {regType === 'l1' ? (
                <>
                  <li>손실 곡면 타원이 다이아몬드(L1) 모서리와 만날 확률이 기하학적으로 매우 높습니다.</li>
                  <li>이러한 특징 때문에 특정 파라미터(축)가 완전히 $0$ 이 되는 <span className="text-pink-400 font-medium">희소성(Sparsity)</span>을 가집니다. (Feature Selection 효과)</li>
                </>
              ) : (
                <>
                  <li>손실 곡면 타원이 원형(L2) 테두리와 부드럽게 접합니다.</li>
                  <li>접점의 좌표가 축 위에 있을 확률이 극히 낮아 가중치(w)들이 $0$ 에 가까워지지만 완전히 $0$ 이 되진 않습니다.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
