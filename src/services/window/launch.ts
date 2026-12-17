import { useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';

/** `app:launch`의 내용. args는 앱 컴포넌트의 launchArgs로 전달된다. */
export interface LaunchRequest {
  appId: string;
  title?: string;
  args?: Record<string, unknown>;
}

/** 다른 앱을 직접 import하지 않고 실행한다. */
export function useLaunchApp(): (request: LaunchRequest) => void {
  const kernel = useKernel();
  return useCallback((request: LaunchRequest) => { kernel.bus.publish('app:launch', 0, request); }, [kernel]);
}
