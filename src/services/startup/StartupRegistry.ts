export type StartupPriority = 'critical' | 'high' | 'normal' | 'low';

export interface StartupEntry {
  id: string;
  name: string;
  description?: string;
  priority: StartupPriority;
  dependencies?: string[]; // 다른 시작 프로그램 ID
  kind: 'service' | 'app';
  component: React.ComponentType<any>;
  props?: Record<string, any>;
  autoStart: boolean;
}

class StartupRegistry {
  private entries = new Map<string, StartupEntry>();
  private running = new Set<string>();
  private completed = new Set<string>();

  register(entry: StartupEntry): void {
    if (this.entries.has(entry.id)) {
      console.warn(`Startup entry "${entry.id}" already registered, overwriting`);
    }
    this.entries.set(entry.id, entry);
  }

  unregister(id: string): void {
    this.entries.delete(id);
  }

  getEntry(id: string): StartupEntry | undefined {
    return this.entries.get(id);
  }

  getAllEntries(): StartupEntry[] {
    return Array.from(this.entries.values());
  }

  getAutoStartEntries(): StartupEntry[] {
    return this.getAllEntries()
      .filter(e => e.autoStart)
      .sort((a, b) => this.priorityValue(a.priority) - this.priorityValue(b.priority));
  }

  private priorityValue(p: StartupPriority): number {
    const map: Record<StartupPriority, number> = {
      critical: 0,
      high: 1,
      normal: 2,
      low: 3,
    };
    return map[p];
  }

  // 의존성 해결 및 실행 순서 계산
  getExecutionOrder(): string[] {
    const entries = this.getAutoStartEntries();
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const order: string[] = [];

    const visit = (id: string, path: string[] = []) => {
      if (visiting.has(id)) {
        throw new Error(`Circular dependency detected: ${path.join(' -> ')} -> ${id}`);
      }
      if (visited.has(id)) return;

      const entry = this.entries.get(id);
      if (!entry) {
        throw new Error(`Unknown startup dependency: ${id}`);
      }

      visiting.add(id);
      
      // 의존성 먼저 실행
      for (const dep of entry.dependencies || []) {
        visit(dep, [...path, id]);
      }

      visiting.delete(id);
      visited.add(id);
      order.push(id);
    };

    for (const entry of entries) {
      visit(entry.id);
    }

    return order;
  }

  markRunning(id: string): void {
    this.running.add(id);
  }

  markCompleted(id: string): void {
    this.running.delete(id);
    this.completed.add(id);
  }

  isRunning(id: string): boolean {
    return this.running.has(id);
  }

  isCompleted(id: string): boolean {
    return this.completed.has(id);
  }

  getStatus(): { running: string[]; completed: string[]; pending: string[] } {
    const all = this.getAutoStartEntries().map(e => e.id);
    return {
      running: Array.from(this.running),
      completed: Array.from(this.completed),
      pending: all.filter(id => !this.running.has(id) && !this.completed.has(id)),
    };
  }
}

export const startupRegistry = new StartupRegistry();

// 편의 함수
export function registerStartup(entry: StartupEntry): void {
  startupRegistry.register(entry);
}

export function unregisterStartup(id: string): void {
  startupRegistry.unregister(id);
}
