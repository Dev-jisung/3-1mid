/**
 * @file concept-map.ts
 * @description 주요 개념별 하이퍼링크 매핑 정보
 */

export interface ConceptLink {
  keyword: string;
  href: string;
  description?: string;
}

export const CONCEPT_MAP: ConceptLink[] = [
  // OS 관련
  { keyword: "컨텍스트 스위칭", href: "/cs/os/process/pcb-and-context-switch", description: "CPU가 프로세스를 교체하는 과정" },
  { keyword: "프로세스 상태", href: "/cs/os/process/process-state", description: "프로세스의 생명주기 상태" },
  { keyword: "스케줄링", href: "/cs/os/process/processing-models", description: "CPU 자원 할당 정책" },
  { keyword: "동기화", href: "/cs/os/process/ipc-shared-memory", description: "공유 자원 접근 제어" },
  
  // Network 관련
  { keyword: "OSI 7계층", href: "/cs/network/0-fundamentals", description: "네트워크 표준 모델" },
  { keyword: "라인 코딩", href: "/cs/network/0-fundamentals/line-coding", description: "디지털 신호 변환" },
  { keyword: "다중화", href: "/cs/network/0-fundamentals/multiplexing", description: "매체 자원 효율화" },
  { keyword: "TCP", href: "/cs/network/3-transport-layer", description: "전송 제어 프로토콜" },
  { keyword: "IP", href: "/cs/network/2-network-layer", description: "인터넷 프로토콜" },
  
  // ML 관련
  { keyword: "회귀 분석", href: "/machine-learning/1-regression-analysis", description: "데이터 간 관계 모델링" },
  { keyword: "SVD", href: "/machine-learning/0-mathematical-foundation", description: "특잇값 분해" },
];
