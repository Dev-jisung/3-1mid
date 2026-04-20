// path: src/components/visualization/ml/SVDVisualization.tsx
"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sliders, Maximize2, Cpu } from 'lucide-react';

export default function SVDVisualization() {
  const [singularValue1, setSingularValue1] = useState(2);
  const [singularValue2, setSingularValue2] = useState(0.5);
  const [rotationAngle, setRotationAngle] = useState(45);

  // SVD components: A = U * Sigma * V^T
  // For simplicity in 2D, let's conceptualize it as a rotation, scaling, and another rotation.
  // We'll apply this to a circle of points.
  
  const numPoints = 36;
  const originalPoints = Array.from({ length: numPoints }).map((_, i) => {
    const theta = (i / numPoints) * 2 * Math.PI;
    return { x: Math.cos(theta), y: Math.sin(theta) };
  });

  const rad = (rotationAngle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Transform points: Scale by singular values, then rotate
  const transformedPoints = originalPoints.map(p => {
    // Scale (Sigma)
    const sx = p.x * singularValue1;
    const sy = p.y * singularValue2;
    // Rotate (U)
    const tx = sx * cos - sy * sin;
    const ty = sx * sin + sy * cos;
    return { x: tx, y: ty };
  });

  const viewBoxSize = 10;
  const center = viewBoxSize / 2;
  const scale = 1.5;

  return (
    <div className="w-full max-w-3xl mx-auto my-8 p-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl text-slate-200 font-sans">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
          <Cpu size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-100">특이값 분해 (SVD) 기하학적 의미</h3>
          <p className="text-sm text-slate-400">행렬 변환: 회전 (U, V) 및 스케일링 (Σ)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex flex-col justify-center items-center h-[300px] bg-slate-950/50 rounded-xl border border-slate-800 relative overflow-hidden">
          {/* Grid lines */}
          <svg width="100%" height="100%" viewBox="0 0 10 10" className="absolute inset-0 opacity-20 pointer-events-none">
            {Array.from({ length: 11 }).map((_, i) => (
              <React.Fragment key={`grid-${i}`}>
                <line x1={i} y1="0" x2={i} y2="10" stroke="#94a3b8" strokeWidth="0.02" />
                <line x1="0" y1={i} x2="10" y2={i} stroke="#94a3b8" strokeWidth="0.02" />
              </React.Fragment>
            ))}
            <line x1="5" y1="0" x2="5" y2="10" stroke="#94a3b8" strokeWidth="0.05" />
            <line x1="0" y1="5" x2="10" y2="5" stroke="#94a3b8" strokeWidth="0.05" />
          </svg>

          <svg width="100%" height="100%" viewBox="0 0 10 10" className="relative z-10 overflow-visible">
            {/* Draw transformed polygon */}
            <motion.polygon
              points={transformedPoints.map(p => `${center + p.x * scale},${center - p.y * scale}`).join(' ')}
              fill="rgba(59, 130, 246, 0.2)"
              stroke="#3b82f6"
              strokeWidth="0.04"
              initial={false}
              animate={{ 
                points: transformedPoints.map(p => `${center + p.x * scale},${center - p.y * scale}`).join(' ') 
              }}
              transition={{ type: "spring", bounce: 0, duration: 0.5 }}
            />
            
            {/* Draw points */}
            {transformedPoints.map((p, i) => (
              <motion.circle
                key={i}
                r="0.08"
                fill="#60a5fa"
                initial={false}
                animate={{ cx: center + p.x * scale, cy: center - p.y * scale }}
                transition={{ type: "spring", bounce: 0, duration: 0.5 }}
              />
            ))}

            {/* Principal axes based on sigmas and rotation */}
            <motion.line
              stroke="#ef4444"
              strokeWidth="0.06"
              strokeDasharray="0.1 0.1"
              initial={false}
              animate={{
                x1: center,
                y1: center,
                x2: center + (singularValue1 * scale * cos),
                y2: center - (singularValue1 * scale * sin)
              }}
            />
            <motion.line
              stroke="#22c55e"
              strokeWidth="0.06"
              strokeDasharray="0.1 0.1"
              initial={false}
              animate={{
                x1: center,
                y1: center,
                x2: center + (singularValue2 * scale * -sin),
                y2: center - (singularValue2 * scale * cos)
              }}
            />
          </svg>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Maximize2 size={14} className="text-red-400" />
                특이값 1 ($\sigma_1$)
              </label>
              <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono">{singularValue1.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0" max="3" step="0.1" 
              value={singularValue1} 
              onChange={(e) => setSingularValue1(parseFloat(e.target.value))}
              className="w-full accent-red-500 rounded-lg appearance-none bg-slate-700 h-1.5 outline-none cursor-pointer" 
            />
            <p className="text-xs text-slate-500 mt-2">첫 번째 주성분 축의 정보량(분산)을 결정합니다. 값이 0에 가까워지면 차원이 축소됩니다.</p>
          </div>

          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Maximize2 size={14} className="text-green-400" />
                특이값 2 ($\sigma_2$)
              </label>
              <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono">{singularValue2.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0" max="3" step="0.1" 
              value={singularValue2} 
              onChange={(e) => setSingularValue2(parseFloat(e.target.value))}
              className="w-full accent-green-500 rounded-lg appearance-none bg-slate-700 h-1.5 outline-none cursor-pointer" 
            />
            <p className="text-xs text-slate-500 mt-2">두 번째 축의 분산입니다. 주성분 분석(PCA)에서 정보 손실의 크기를 시각적으로 보여줍니다.</p>
          </div>

          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Sliders size={14} className="text-blue-400" />
                직교 행렬 회전각도 ($\theta$)
              </label>
              <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono">{rotationAngle}°</span>
            </div>
            <input 
              type="range" min="0" max="360" step="1" 
              value={rotationAngle} 
              onChange={(e) => setRotationAngle(parseInt(e.target.value))}
              className="w-full accent-blue-500 rounded-lg appearance-none bg-slate-700 h-1.5 outline-none cursor-pointer" 
            />
            <p className="text-xs text-slate-500 mt-2">직교 행렬(Orthogonal Matrix) $U$ 에 의한 데이터 공간의 회전을 나타냅니다.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
