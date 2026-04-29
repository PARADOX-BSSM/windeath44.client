# kernel

OS 코어. 프로세스 수명주기 관리(ProcessManager), 타입 안전 IPC(EventBus), 부트스트랩(Kernel).

## Import

```typescript
import {
  Kernel,
  initKernel,
  getKernel,
  ProcessManager,
  EventBus,
  KernelEventBus,
} from '@windeath44/core';
```

## Process

모든 기능은 `Process` 단위로 동작한다.

```typescript
interface Process {
  pid: number;
  name: string;
  status: 'running' | 'suspended' | 'killed';
  kind: 'system' | 'service' | 'app';
  parentPid: number | undefined;
  metadata: ProcessMetadata;
}
```

- `system`: 커널 수준, kill 불가
- `service`: 백그라운드 서비스, UI 없음
- `app`: 사용자 앱, 윈도우 보유

## Kernel

싱글턴 커널. `KernelProvider`(React 바인딩)가 생성을 담당.

```typescript
const kernel = initKernel();

await kernel.boot({
  features: [
    (k) => k.spawn({ name: 'shell', kind: 'system', ... }),
    (k) => k.spawn({ name: 'my-service', kind: 'service', ... }),
  ],
});
// boot 완료 후 'desktop:ready' IPC 이벤트 발행됨
```

## ProcessManager

```typescript
const pm = kernel.processManager;

const proc = pm.spawn({ name: 'worker', kind: 'app', metadata: { ... } });
pm.suspend(proc.pid);
pm.resume(proc.pid);
pm.kill(proc.pid);

const all = pm.list();        // ReadonlyArray<Process>
const p   = pm.get(proc.pid); // Process | undefined

const unsub = pm.subscribe((event) => {
  // event.type: 'spawn' | 'kill' | 'suspend' | 'resume' | 'status-change'
  // event.process: Process
});
unsub(); // 구독 해제
```

## IPC — EventBus / KernelEventBus

```typescript
// 발행
kernel.bus.publish('window:open', senderPid, { pid: 42, title: 'My App' });

// 구독 (일반)
const token = kernel.bus.subscribe('window:open', (event) => {
  console.log(event.payload.pid);
});
kernel.bus.unsubscribe(token);

// 구독 (pid 태그 — 프로세스 kill 시 자동 해제)
kernel.bus.subscribeAs(myPid, 'window:open', handler);
```

## SystemEventMap 확장 (Declaration Merging)

```typescript
declare module '@windeath44/core' {
  interface SystemEventMap {
    'fs:changed': { path: string };
    'fs:error':   { path: string; code: string };
  }
}
```
