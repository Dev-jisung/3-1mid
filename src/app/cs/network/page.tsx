"use client";

import React from "react";
import {
  Globe,
  Layers,
  Route,
  Network,
  Cpu,
  Wifi,
  ShieldAlert,
  Radio,
} from "lucide-react";
import { SubjectLayout } from "@/src/components/wiki/SubjectLayout";
import { RoadmapItem } from "@/src/components/wiki/RoadmapItem";

// 커리큘럼 데이터 — L1→L2→L3→L4 하위 계층 + 상위 계층 순서
const networkData = [
  {
    id: "fundamentals",
    title: "1. Physical Layer",
    desc: "비트 단위의 신호 전달과 전송 매체의 물리적 특성을 다룹니다. Shannon-Hartley 정리, 디지털 인코딩, 다중화 기법과 현업 인프라 설계를 학습합니다.",
    keywords: "Signal, Encoding, Multiplexing",
    href: "/cs/network/0-fundamentals",
    icon: <Radio className="w-5 h-5 text-rose-500" />,
    borderColorClass:
      "group-hover:border-rose-400 group-hover:shadow-rose-500/20",
    badgeClass: "bg-rose-50 text-rose-600",
  },
  {
    id: "link",
    title: "2. Data Link Layer",
    desc: "인접한 노드 간의 신뢰성 있는 전송을 담당합니다. 프레이밍, CRC 에러 탐지, CSMA/CD·CA 프로토콜, L2 스위칭과 VLAN을 다룹니다.",
    keywords: "MAC, CRC, Ethernet, ARP",
    href: "/cs/network/1-datalink-layer",
    icon: <Cpu className="w-5 h-5 text-purple-500" />,
    borderColorClass:
      "group-hover:border-purple-400 group-hover:shadow-purple-500/20",
    badgeClass: "bg-purple-50 text-purple-600",
  },
  {
    id: "network-layer",
    title: "3. Network Layer",
    desc: "데이터의 최적 경로를 찾는 계층입니다. IPv4/IPv6 주소 체계, CIDR 서브넷팅, Dijkstra 라우팅 알고리즘, NAT/DHCP/ICMP를 학습합니다.",
    keywords: "IP, OSPF, BGP, Subnetting",
    href: "/cs/network/2-network-layer",
    icon: <Network className="w-5 h-5 text-emerald-500" />,
    borderColorClass:
      "group-hover:border-emerald-400 group-hover:shadow-emerald-500/20",
    badgeClass: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "transport",
    title: "4. Transport Layer",
    desc: "프로세스 간 논리적 통신을 제공합니다. TCP의 3-Way Handshake, 혼잡 제어(AIMD, CUBIC), 슬라이딩 윈도우와 UDP를 비교 분석합니다.",
    keywords: "TCP/UDP, Congestion Control",
    href: "/cs/network/3-transport-layer",
    icon: <Route className="w-5 h-5 text-orange-500" />,
    borderColorClass:
      "group-hover:border-orange-400 group-hover:shadow-orange-500/20",
    badgeClass: "bg-orange-50 text-orange-600",
  },
  {
    id: "application",
    title: "5. Application Layer",
    desc: "사용자와 맞닿은 최상위 계층입니다. 웹의 기반인 HTTP, 도메인을 변환하는 DNS, 이메일 프로토콜(SMTP)과 소켓 프로그래밍을 다룹니다.",
    keywords: "HTTP, DNS, Socket",
    href: "/cs/network/application",
    icon: <Layers className="w-5 h-5 text-blue-500" />,
    borderColorClass:
      "group-hover:border-blue-400 group-hover:shadow-blue-500/20",
    badgeClass: "bg-blue-50 text-blue-600",
  },
  {
    id: "wireless",
    title: "6. Wireless & Mobile",
    desc: "현대 모바일 환경의 핵심입니다. 무선 랜(Wi-Fi)의 특징, 셀룰러 네트워크 아키텍처, 기기 이동 시의 연결 유지 메커니즘을 배웁니다.",
    keywords: "802.11, Cellular, Mobility",
    href: "/cs/network/wireless",
    icon: <Wifi className="w-5 h-5 text-sky-500" />,
    borderColorClass:
      "group-hover:border-sky-400 group-hover:shadow-sky-500/20",
    badgeClass: "bg-sky-50 text-sky-600",
  },
  {
    id: "security",
    title: "7. Network Security",
    desc: "네트워크 위협으로부터 시스템을 보호합니다. 대칭/공개키 암호화 기반 지식부터 인증, SSL/TLS(HTTPS), 방화벽의 원리까지 폭넓게 짚어봅니다.",
    keywords: "Cryptography, TLS, Firewall",
    href: "/cs/network/security",
    icon: <ShieldAlert className="w-5 h-5 text-red-500" />,
    borderColorClass:
      "group-hover:border-red-400 group-hover:shadow-red-500/20",
    badgeClass: "bg-red-50 text-red-600",
  },
];

export default function NetworkLandingPage() {
  return (
    <SubjectLayout
      title="Computer Networking"
      description="독립적인 컴퓨터들이 서로 연결되어 데이터를 교환하는 원리와 거대한 인터넷을 구성하는 기반 프로토콜을 학습합니다."
      headerIcon={<Globe className="w-10 h-10 text-blue-600" />}
      getStartedHref="/cs/network/introduce"
      // 변경된 부분
      whyTitle="무엇을 배우고 어디에 활용하나요?"
      whyContents={[
        "학습 내용: OSI 7계층과 TCP/IP 모델을 바탕으로 HTTP, DNS, TCP/UDP 프로토콜의 동작 방식부터 데이터 전송 최적화 및 보안 메커니즘을 배웁니다.",
        "실무 활용: 대규모 트래픽 처리를 위한 로드 밸런싱 설계, 백엔드 API 성능 최적화, 네트워크 장애 디버깅, 그리고 클라우드 인프라(AWS/GCP)의 가상 네트워크 구축에 필수적으로 활용됩니다.",
      ]}
    >
      {/* Roadmap List */}
      {networkData.map((item) => (
        <RoadmapItem
          key={item.id}
          href={item.href}
          title={item.title}
          description={item.desc}
          keywords={item.keywords}
          icon={item.icon}
          borderColorClass={item.borderColorClass}
          badgeClass={item.badgeClass}
        />
      ))}
    </SubjectLayout>
  );
}
