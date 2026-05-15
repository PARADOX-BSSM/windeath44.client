import { useState, useEffect } from 'react';
import type React from 'react';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { tokens } from '../../widgets/tokens';

const t = tokens;

export const appManifest = {
  id: 'service.alert',
  name: 'Alert',
  displayName: '경고',
  version: '0.1.0',
  kind: 'service' as const,
  renderMode: 'hidden' as const,
  singleton: true,
  autoStart: true,
  priority: 'high' as const,
  icon: '/assets/apps/black_stone.svg',
  showOnDesktop: false,
  showInMenu: false,
  windowSize: { width: 400, height: 220 },
  windowPosition: { x: 240, y: 180 },
  get component() { return AlertService; },
};

export { AlertService as Alert };

const btnStyle: React.CSSProperties = {
  width: 80,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'Galmuri11',
  fontSize: 14,
  background: '#ffd3fb',
  border: 'none',
  cursor: 'pointer',
  boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
};

interface AlertPayload {
  text: string;
  icon?: string;
  showCancel?: boolean;
}

function ModalContent({ text, icon, onConfirm, onCancel }: {
  text: string;
  icon?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%',
      gap: 20,
      background: t.color.lightPrimary,
      padding: '24px 32px',
      fontFamily: 'Galmuri11',
      fontSize: 16,
      boxSizing: 'border-box',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        gap: 24,
        width: '100%',
        flex: 1,
      }}>
        {icon && (
          <img src={icon} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} />
        )}
        <p style={{
          color: '#2e2e2e',
          fontSize: 16,
          fontFamily: 'Galmuri11',
          wordWrap: 'break-word',
          margin: 0,
          flex: 1,
        }}>
          {text}
        </p>
      </div>
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 12,
        width: '100%',
      }}>
        <button style={btnStyle} onClick={onConfirm}>확인</button>
        <button style={btnStyle} onClick={onCancel}>취소</button>
      </div>
      <button
        onClick={onCancel}
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          width: 24,
          height: 24,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'Galmuri11',
          fontSize: 16,
          color: '#2e2e2e',
        }}
      >
        ✕
      </button>
    </div>
  );
}

export function AlertService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const { open: openWindow, close, findByPackageId } = useWindowManager();

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  useEffect(() => {
    const token = kernel.bus.subscribe('alert:show', (event) => {
      const payload = event.payload as AlertPayload;
      const existing = findByPackageId('service.alert');
      if (existing) close(existing.id);

      const handleDismiss = () => {
        const win = findByPackageId('service.alert');
        if (win) close(win.id);
      };

      openWindow({
        pid: pid ?? 0,
        packageId: 'service.alert',
        title: '경고',
        icon: payload.icon ?? '/assets/apps/black_stone.svg',
        initialSize: { width: 400, height: 220 },
        initialPosition: { x: 240, y: 180 },
        resizable: false,
        closable: false,
        children: <ModalContent
          text={payload.text}
          icon={payload.icon}
          onConfirm={handleDismiss}
          onCancel={handleDismiss}
        />,
      });
    });

    const dismissToken = kernel.bus.subscribe('alert:dismiss', () => {
      const existing = findByPackageId('service.alert');
      if (existing) close(existing.id);
    });

    return () => {
      kernel.bus.unsubscribe(token);
      kernel.bus.unsubscribe(dismissToken);
    };
  }, [pid, kernel, openWindow, close, findByPackageId]);

  return null;
}
