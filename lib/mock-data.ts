import type { NotionPage } from "./types"

export const initialPages: NotionPage[] = [
  {
    id: "1",
    title: "시작하기",
    icon: "🚀",
    coverImage: undefined,
    content: [
      {
        id: "b1",
        type: "heading1",
        content: "Notion에 오신 것을 환영합니다",
      },
      {
        id: "b2",
        type: "text",
        content:
          "Notion은 노트, 작업, 위키, 데이터베이스를 위한 올인원 워크스페이스입니다.",
      },
      {
        id: "b3",
        type: "heading2",
        content: "주요 기능",
      },
      {
        id: "b4",
        type: "bulleted-list",
        content: "페이지를 자유롭게 생성하고 관리하세요",
      },
      {
        id: "b5",
        type: "bulleted-list",
        content: "다양한 블록 타입으로 콘텐츠를 구성하세요",
      },
      {
        id: "b6",
        type: "bulleted-list",
        content: "하위 페이지를 만들어 구조를 정리하세요",
      },
      {
        id: "b7",
        type: "to-do",
        content: "첫 번째 페이지 만들어보기",
        checked: true,
      },
      {
        id: "b8",
        type: "to-do",
        content: "블록 편집해보기",
        checked: false,
      },
      {
        id: "b9",
        type: "to-do",
        content: "즐겨찾기에 추가해보기",
        checked: false,
      },
      {
        id: "b10",
        type: "callout",
        content: "팁: 사이드바에서 + 버튼을 눌러 새 페이지를 추가할 수 있습니다.",
      },
    ],
    parentId: undefined,
    children: ["3"],
    createdAt: "2025-01-15T09:00:00Z",
    updatedAt: "2025-01-15T09:00:00Z",
    isFavorite: true,
  },
  {
    id: "2",
    title: "프로젝트 계획",
    icon: "📋",
    coverImage: undefined,
    content: [
      {
        id: "b11",
        type: "heading1",
        content: "2025 프로젝트 로드맵",
      },
      {
        id: "b12",
        type: "text",
        content: "이 페이지는 프로젝트 일정과 목표를 관리하기 위한 공간입니다.",
      },
      {
        id: "b13",
        type: "heading2",
        content: "Q1 목표",
      },
      {
        id: "b14",
        type: "numbered-list",
        content: "제품 MVP 출시",
      },
      {
        id: "b15",
        type: "numbered-list",
        content: "사용자 피드백 수집",
      },
      {
        id: "b16",
        type: "numbered-list",
        content: "팀 확장 (3명 → 5명)",
      },
      {
        id: "b17",
        type: "quote",
        content:
          "완벽을 기다리지 마세요. 완벽은 절대 오지 않습니다. 시작하세요.",
      },
      {
        id: "b18",
        type: "divider",
        content: "",
      },
      {
        id: "b19",
        type: "heading2",
        content: "진행 상황",
      },
      {
        id: "b20",
        type: "to-do",
        content: "디자인 시스템 구축",
        checked: true,
      },
      {
        id: "b21",
        type: "to-do",
        content: "백엔드 API 개발",
        checked: true,
      },
      {
        id: "b22",
        type: "to-do",
        content: "프론트엔드 개발",
        checked: false,
      },
      {
        id: "b23",
        type: "to-do",
        content: "QA 테스트",
        checked: false,
      },
    ],
    parentId: undefined,
    children: [],
    createdAt: "2025-01-16T10:00:00Z",
    updatedAt: "2025-01-16T10:00:00Z",
    isFavorite: true,
  },
  {
    id: "3",
    title: "회의록",
    icon: "📝",
    coverImage: undefined,
    content: [
      {
        id: "b24",
        type: "heading1",
        content: "주간 팀 미팅",
      },
      {
        id: "b25",
        type: "text",
        content: "날짜: 2025년 1월 20일 (월) 오전 10:00",
      },
      {
        id: "b26",
        type: "text",
        content: "참석자: 김민수, 이지영, 박현우, 최서연",
      },
      {
        id: "b27",
        type: "heading2",
        content: "안건",
      },
      {
        id: "b28",
        type: "numbered-list",
        content: "지난주 진행 사항 공유",
      },
      {
        id: "b29",
        type: "numbered-list",
        content: "이번 주 우선 순위 논의",
      },
      {
        id: "b30",
        type: "numbered-list",
        content: "블로커 및 이슈 공유",
      },
      {
        id: "b31",
        type: "heading2",
        content: "액션 아이템",
      },
      {
        id: "b32",
        type: "to-do",
        content: "김민수: API 문서 업데이트",
        checked: false,
      },
      {
        id: "b33",
        type: "to-do",
        content: "이지영: 디자인 리뷰 완료",
        checked: false,
      },
      {
        id: "b34",
        type: "to-do",
        content: "박현우: 테스트 케이스 작성",
        checked: false,
      },
    ],
    parentId: "1",
    children: [],
    createdAt: "2025-01-17T11:00:00Z",
    updatedAt: "2025-01-17T11:00:00Z",
    isFavorite: false,
  },
  {
    id: "4",
    title: "개인 메모",
    icon: "💡",
    coverImage: undefined,
    content: [
      {
        id: "b35",
        type: "heading1",
        content: "아이디어 노트",
      },
      {
        id: "b36",
        type: "text",
        content: "떠오르는 아이디어를 정리하는 공간입니다.",
      },
      {
        id: "b37",
        type: "heading3",
        content: "읽을 책",
      },
      {
        id: "b38",
        type: "bulleted-list",
        content: "디자인의 디자인 - 하라 켄야",
      },
      {
        id: "b39",
        type: "bulleted-list",
        content: "린 스타트업 - 에릭 리스",
      },
      {
        id: "b40",
        type: "bulleted-list",
        content: "제로 투 원 - 피터 틸",
      },
      {
        id: "b41",
        type: "heading3",
        content: "배우고 싶은 기술",
      },
      {
        id: "b42",
        type: "to-do",
        content: "TypeScript 고급 패턴",
        checked: true,
      },
      {
        id: "b43",
        type: "to-do",
        content: "WebGL / Three.js",
        checked: false,
      },
      {
        id: "b44",
        type: "to-do",
        content: "Rust 기초",
        checked: false,
      },
      {
        id: "b45",
        type: "toggle",
        content: "참고 링크 모음",
        children: [
          {
            id: "b46",
            type: "text",
            content: "MDN Web Docs, Stack Overflow, GitHub",
          },
        ],
      },
    ],
    parentId: undefined,
    children: [],
    createdAt: "2025-01-18T12:00:00Z",
    updatedAt: "2025-01-18T12:00:00Z",
    isFavorite: false,
  },
  {
    id: "5",
    title: "팀 위키",
    icon: "📚",
    coverImage: undefined,
    content: [
      {
        id: "b47",
        type: "heading1",
        content: "팀 위키",
      },
      {
        id: "b48",
        type: "callout",
        content: "이 문서는 팀의 공통 지식과 가이드를 모아둔 곳입니다.",
      },
      {
        id: "b49",
        type: "heading2",
        content: "온보딩 가이드",
      },
      {
        id: "b50",
        type: "text",
        content:
          "새로운 팀원을 위한 온보딩 가이드입니다. 아래 체크리스트를 따라주세요.",
      },
      {
        id: "b51",
        type: "to-do",
        content: "Slack 채널 가입하기",
        checked: false,
      },
      {
        id: "b52",
        type: "to-do",
        content: "GitHub 접근 권한 요청하기",
        checked: false,
      },
      {
        id: "b53",
        type: "to-do",
        content: "개발 환경 세팅하기",
        checked: false,
      },
      {
        id: "b54",
        type: "to-do",
        content: "팀 문화 문서 읽기",
        checked: false,
      },
      {
        id: "b55",
        type: "divider",
        content: "",
      },
      {
        id: "b56",
        type: "heading2",
        content: "코드 컨벤션",
      },
      {
        id: "b57",
        type: "text",
        content:
          "프로젝트에서 사용하는 코딩 컨벤션은 다음과 같습니다.",
      },
      {
        id: "b58",
        type: "bulleted-list",
        content: "변수명은 camelCase를 사용합니다",
      },
      {
        id: "b59",
        type: "bulleted-list",
        content: "컴포넌트명은 PascalCase를 사용합니다",
      },
      {
        id: "b60",
        type: "bulleted-list",
        content: "CSS 클래스는 Tailwind CSS를 사용합니다",
      },
    ],
    parentId: undefined,
    children: [],
    createdAt: "2025-01-19T13:00:00Z",
    updatedAt: "2025-01-19T13:00:00Z",
    isFavorite: false,
  },
]
