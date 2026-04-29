# vfs

어댑터 패턴 기반 가상 파일 시스템. POSIX 경로, 워처, serialize/hydrate 지원.

## Import

```typescript
import { VFSProvider, useFS, MemoryAdapter, LocalStorageAdapter } from '@windeath44/core/vfs';
```

## 기본 사용법

```tsx
<VFSProvider adapter={new MemoryAdapter()} initialCwd="/home">
  <FileManager />
</VFSProvider>

function FileManager() {
  const { adapter, cwd, resolvePath } = useFS();
  await adapter.writeFile(resolvePath('notes.txt'), 'Hello!');
}
```

## 어댑터

| 어댑터 | 설명 |
|--------|------|
| `MemoryAdapter` | 인메모리, SSR 안전 |
| `LocalStorageAdapter` | MemoryAdapter + localStorage 자동 저장/복원 |

## IFileSystemAdapter API

```typescript
await fs.readFile(path)
await fs.writeFile(path, content, mkdirp?)
await fs.unlink(path)
await fs.mkdir(path, exist_ok?)
await fs.rmdir(path, recursive?)
await fs.readdir(path)   // → FileNode[]
await fs.stat(path)      // → FileNode
await fs.exists(path)    // → boolean
await fs.rename(src, dst)
await fs.copy(src, dst)
fs.watch(path, cb, recursive?)  // → unsubscribe
fs.serialize()           // → SerializedFS
fs.hydrate(data)
```

## VFS 에러

```typescript
import { VFSError } from '@windeath44/core/vfs';
// 에러 코드: ENOENT, EEXIST, ENOTDIR, EISDIR, ENOTEMPTY, EPERM
```

## 경로 유틸

```typescript
import { vfsPath } from '@windeath44/core/vfs';
vfsPath.join('/home', 'user', 'docs')     // '/home/user/docs'
vfsPath.dirname('/home/user/docs')        // '/home/user'
vfsPath.basename('/home/user/docs/a.txt') // 'a.txt'
vfsPath.extname('/home/user/docs/a.txt')  // '.txt'
vfsPath.normalize('/a//b/../c')           // '/a/c'
```
