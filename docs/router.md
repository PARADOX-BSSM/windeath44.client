# router

프로세스 단위 딥링크 + 해시/히스토리 기반 URL 네비게이션.

## Import

```typescript
import { RouterProvider, useRouter, navigationFeature } from '@windeath44/core/router';
```

## 기본 사용법

```tsx
const routes = [
  { path: '/home', processName: 'home' },
  { path: '/files/:path*', processName: 'file-manager' },
  { path: '/app/:id', processName: 'app-runner' },
];

<RouterProvider mode="hash" routes={routes}>
  <Shell />
</RouterProvider>
```

## useRouter API

```typescript
const {
  location,              // 현재 경로 문자열
  match,                 // RouteMatch | null
  navigate(path, opts?), // 이동 (opts.replace=true 이면 replace)
  navigateDeepLink(url), // windeath44:// 딥링크로 이동
  back(),
  forward(),
} = useRouter();
```

## 딥링크

```
windeath44://processName/path?key=value
```

```typescript
import { encodeDeepLink, decodeDeepLink } from '@windeath44/core/router';

encodeDeepLink({ processName: 'terminal', path: '/logs', query: { filter: 'error' } });
decodeDeepLink('windeath44://terminal/logs?filter=error');
```

## matchRoute

```typescript
import { matchRoute } from '@windeath44/core/router';
matchRoute('/files/home/user/docs', routes);
// → { route, params: { path: 'home/user/docs' }, rest: '' }
```

## RouterMode

| mode | 설명 |
|------|------|
| `hash` (기본) | `#/path` — SPA, 서버 설정 불필요 |
| `history` | `/path` — pushState, 서버 fallback 필요 |
