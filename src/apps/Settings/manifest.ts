import type { AppManifest } from '@windeath44/core';
import Settings from './index';
import { SettingsProvider } from './context';

export const manifest: AppManifest = {
  name: 'settings',
  displayName: '설정',
  version: '1.0.0',
  description: '시스템 설정 및 계정 관리',
  icon: '/assets/apps/settings.svg',
  category: 'system',
  permissions: ['read_settings', 'write_settings', 'delete_account'],
  entryProcess: 'settings',
  route: '/settings',
  launch: (kernel) => {
    // Settings 앱 프로세스 생성
    const process = kernel.spawn('settings', {
      component: () => (
        <SettingsProvider>
          <Settings />
        </SettingsProvider>
      ),
      window: {
        title: '설정',
        width: 400,
        height: 500,
        resizable: true,
        minimizable: true,
        maximizable: true,
      },
    });
    
    return process;
  },
};