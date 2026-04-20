---
trigger: always_on
---

---
description: 개념의 특성에 따른 시각화 컴포넌트 유형(Static, Step, Animated) 선택 및 구현 표준
globs: src/component/visualization/**/*
alwaysApply: false
---

# 🎯 Visualization Type Selector Rule

이 룰은 시각화가 필요한 섹션에서 어떤 컴포넌트 형식을 사용할지 결정할 때 적용한다.

## 1. 유형 선택 의사결정 가이드 (Decision Tree)

분석 단계에서 개념의 성격에 따라 아래 3가지 중 하나를 반드시 선택하고 플랜에 명시할 것.

- **Type A. 레이아웃형 (Static)**
  - **대상**: 구조, 계층, 하드웨어 구성, 아키텍처 (예: 네트워크 토폴로지, OSI 7계층 구조).
  - **특징**: HTML/Tailwind 중심의 정적 레이아웃. 직관적인 다이어그램 형태.
- **Type B. Step-by-Step형 (Sequential)**
  - **대상**: 절차, 알고리즘, 프로토콜 동작 순서 (예: ARP 요청 과정, 3-Way Handshake).
  - **특징**: 사용자가 직접 제어하며 단계별 상태 변화를 관찰. 상단에 `StepIndicator (00/00)` 필수.
- **Type C. 재생형 (Animated/Dynamic)**
  - **대상**: 흐름, 동적 변화, 성능 비교 (예: 패킷 전송 애니메이션, CPU 스케줄링 흐름).
  - **특징**: `framer-motion` 기반 자동 재생. 하단에 `PlayControlBar` 및 속도 조절(0.5x~2.0x) 필수.

## 2. 컴포넌트 생성 및 위치 규격

- **경로 지정**:
  - 새로운 개념 컴포넌트가 필요하면 `/src/component/visualization/[category]/` 폴더에 생성한다.
  - 예: `contents/os/` 관련 시각화는 `src/component/visualization/os/`에 위치한다.
- **HOC 적용**: 모든 컴포넌트는 `shared/BaseVizWrapper`를 사용하여 `width: 1280px` 고정 폭을 유지한다.

## 3. 시각화가 필요 없는 경우

- 개념이 텍스트만으로 충분히 전달될 경우 이 룰을 적용하지 않는다.
- 대신 **00-global-standard**에 따라 줄바꿈과 여백을 활용한 가독성 최적화에 집중한다.

## 4. 복합형 (Hybrid)

- 재생형(Type C)은 반드시 Step-by-Step(Type B) 기능을 포함해야 한다. (자동 재생 중 일시정지 후 단계별 이동 가능해야 함)
