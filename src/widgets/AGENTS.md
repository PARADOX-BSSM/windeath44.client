<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# widgets

## Purpose
windeath44 XP 스타일 재사용 UI 컴포넌트 라이브러리. 핑크 레트로 Windows XP 디자인 시스템을 구현한다. 모든 컴포넌트는 `index.ts`에서 barrel export된다.

## Key Files

| File | Description |
|------|-------------|
| `index.ts` | 모든 위젯의 barrel export — 항상 여기서 import |
| `tokens.ts` | CSS 변수 토큰 정의 — 색상, 그림자, 타이포그래피 |
| `Button.tsx` | XP 스타일 버튼 — raised/sunken 상태 |
| `Input.tsx` | XP 스타일 텍스트 입력 |
| `Label.tsx` | 폼 레이블 |
| `Select.tsx` | XP 스타일 드롭다운 |
| `SunkenPanel.tsx` | 들어간 패널 (리스트 배경, 입력 영역) |
| `WindowChrome.tsx` | XP 창 테두리 + 타이틀바 |
| `WindowFrame.tsx` | 창 레이아웃 래퍼 |
| `ScrollBox.tsx` | XP 스타일 스크롤 영역 |
| `IconGridItem.tsx` | 데스크톱/탐색기 아이콘 그리드 아이템 |
| `PostItem.tsx` | 게시물 목록 아이템 |
| `ProfileCard.tsx` | 사용자 프로필 카드 |
| `ImageCropper.tsx` | 사진 자르기 — 끌기·확대, 저장 크기 지정 |
| `SectionTitle.tsx` | 섹션 제목 |
| `icons.tsx` | SVG 아이콘 컴포넌트 모음 |

## For AI Agents

### Working In This Directory
- 새 위젯 추가 시 `index.ts`에 export 추가 필수.
- CSS 변수는 `tokens.ts`에서 정의된 것만 사용 (`--color-*`, `--shadow-*` 등).
- 상태(state), API 호출, 비즈니스 로직 포함 금지 — 순수 프레젠테이션 컴포넌트만.
- `/project:new-widget` 스킬로 XP 스타일 보일러플레이트 자동 생성 가능.
- `/project:review-component` 스킬로 디자인 시스템 준수 여부 검토 가능.

### Common Patterns
```typescript
// 그림자 패턴 (XP 입체감)
// --shadow-raised  : 돌출 (버튼, 패널)
// --shadow-sunken  : 들어간 (입력, 리스트)
// --shadow-inset   : 인셋 (선택된 상태)

// 올바른 import
import { Button, SunkenPanel, WindowChrome } from '../widgets';
```

## Dependencies

### External
- `tokens.ts` CSS 변수 — `src/styles/`의 전역 CSS에서 정의됨

<!-- MANUAL: -->
