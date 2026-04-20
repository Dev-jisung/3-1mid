/**
 * @file inventory.ts
 * @description 시각화 컴포넌트 통합 관리 인벤토리
 */

export const VIZ_INVENTORY = {
  OS: [
    "ContextSwitchAnimation",
    "HistoryArchitecture",
    "InterruptVsPolling",
    "JobSimulator",
    "OSHierarchy",
    "OSMetricsComparison",
    "ProcessMemoryVisualizer",
    "ProcessStateDiagram",
    "RegisterVisualizer",
    "SchedulingMetrics",
    "SchedulingSimulator",
    "SynchronizationVisualizer",
    "ThreadVisualizer",
  ],
  NETWORK: [
    "CongestionControl",
    "CRCCalculator",
    "CSMASimulator",
    "IPLayerVisuals",
    "NetworkBasics",
    "NetworkCommVisuals",
    "NetworkConfigVisuals",
    "OSIModelVisuals",
    "SignalWaveVisualizer",
    "SubnetCalculator",
    "TCPHandshake",
  ],
  ML: [
    "RegularizationPaths",
    "SVDVisualization",
  ]
} as const;

export type VizCategory = keyof typeof VIZ_INVENTORY;
