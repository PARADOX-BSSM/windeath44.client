/**
 * 가상 데스크탑을 바탕화면·작업표시줄과 함께 돌려 본다.
 * 두 앱을 함께 띄워야 하므로 어느 앱에도 속하지 않는 이 폴더에 둔다.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { KernelProvider, useKernel } from '@windeath44/core/react';
import { WindowManagerProvider, useWindowManager } from '@windeath44/core/window';
import { NotificationProvider } from '@windeath44/core/notifications';
import { ContextMenuProvider } from '@windeath44/core/context-menu';
import { Discover } from '../apps/Discover';
import { TaskbarApp } from '../apps/Taskbar';
import {
  addDesktop, getVirtualDesktops, resetVirtualDesktops, switchDesktop,
} from '../services/window/virtualDesktop';

interface Api { wm: ReturnType<typeof useWindowManager>; kernel: ReturnType<typeof useKernel> }
let api: Api | null = null;
let mobile = false;

function Harness() {
  api = { wm: useWindowManager(), kernel: useKernel() };
  return null;
}

function Form({ label }: { label: string }) {
  const [value, setValue] = useState('');
  return <input aria-label={label} value={value} onChange={(e) => setValue(e.target.value)} />;
}

const current = (): Api => {
  if (!api) throw new Error('Harness 누락');
  return api;
};

function openWindow(title: string): string {
  const { kernel, wm } = current();
  const proc = kernel.spawn({ name: title.toLowerCase(), kind: 'app', metadata: { displayName: title, version: '1', packageId: `app.${title}` } });
  kernel.markReady(proc.pid);
  let id = '';
  act(() => { id = wm.open({ pid: proc.pid, packageId: `app.${title}`, title, children: <Form label={`input-${title}`} /> }); });
  return id;
}

const wrapperOf = (id: string) => document.querySelector(`[data-window-id="${id}"]`)?.parentElement ?? null;
const tab = (title: string) => document.querySelector(`.taskbar-tabs button[title="${title}"]`);
const click = (label: string) => act(() => { fireEvent.click(screen.getByLabelText(label)); });
const windowOf = (id: string) => current().wm.windows.find((w) => w.id === id);

/** 데스크탑 2를 만들어 그리로 간다. */
const goToSecondDesktop = () => {
  click('가상 데스크탑 펼치기');
  click('데스크탑 추가');
  click('데스크탑 2');
};

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: () => ({ matches: mobile, addEventListener() {}, removeEventListener() {} }),
});
Object.defineProperty(globalThis, 'ResizeObserver', {
  configurable: true,
  value: class { observe() {} unobserve() {} disconnect() {} },
});

beforeEach(() => { resetVirtualDesktops(); api = null; mobile = false; });

async function setup() {
  render(
    <KernelProvider config={{ features: [] }}>
      <WindowManagerProvider>
        <NotificationProvider>
          <ContextMenuProvider>
            <Discover pid={0} desktopIcons={[]}><TaskbarApp pid={0} /></Discover>
            <Harness />
          </ContextMenuProvider>
        </NotificationProvider>
      </WindowManagerProvider>
    </KernelProvider>,
  );
  await waitFor(() => expect(api).not.toBeNull());
}

describe('가상 데스크탑', () => {
  it('다른 데스크탑에 갔다 와도 숨겨진 창에 쓰던 글이 남는다', async () => {
    await setup();
    const a = openWindow('A');
    fireEvent.change(screen.getByLabelText('input-A'), { target: { value: 'hello' } });
    goToSecondDesktop();
    expect(wrapperOf(a)).toHaveStyle({ display: 'none' });
    expect(tab('A')).toBeNull();
    expect(current().wm.focusedId).toBeNull();

    click('데스크탑 1');
    expect(wrapperOf(a)).toHaveStyle({ display: 'contents' });
    expect(screen.getByLabelText('input-A')).toHaveValue('hello');
    expect(current().wm.focusedId).toBe(a);
  });

  it('다른 데스크탑의 창에 포커스가 가면(이미 열린 앱을 다시 실행) 그 데스크탑으로 넘어간다', async () => {
    await setup();
    const a = openWindow('A');
    goToSecondDesktop();
    const b = openWindow('B');
    expect(getVirtualDesktops().assignment).toEqual({ [a]: 0, [b]: 1 });

    act(() => current().wm.focus(a));
    expect(getVirtualDesktops().current).toBe(0);
    expect(wrapperOf(b)).toHaveStyle({ display: 'none' });

    act(() => current().wm.minimize(a));
    click('데스크탑 2');
    act(() => current().wm.restore(a));
    expect(getVirtualDesktops().current).toBe(0);
    expect(windowOf(a)?.status).toBe('normal');
  });

  it('최소화한 창은 데스크탑을 오가도 최소화된 탭으로 남고 눌러서 복원된다', async () => {
    await setup();
    openWindow('A');
    goToSecondDesktop();
    const b = openWindow('B');
    act(() => current().wm.minimize(b));
    click('데스크탑 1');
    click('데스크탑 2');
    expect(tab('B')).toHaveClass('minimized');

    act(() => { fireEvent.click(tab('B') as Element); });
    expect(windowOf(b)?.status).toBe('normal');
    expect(current().wm.focusedId).toBe(b);
  });

  it('창을 모두 닫으면 창 배정도 비고, 지금 데스크탑에 머문다', async () => {
    await setup();
    const a = openWindow('A');
    goToSecondDesktop();
    const b = openWindow('B');
    act(() => { current().wm.close(b); });
    expect(getVirtualDesktops().current).toBe(1);
    act(() => { current().wm.close(a); });
    expect(getVirtualDesktops().assignment).toEqual({});
  });

  it('보고 있던 마지막 데스크탑을 지우면 그 창들이 앞 데스크탑에 보인다', async () => {
    await setup();
    openWindow('A');
    goToSecondDesktop();
    const b = openWindow('B');
    click('마지막 데스크탑 삭제');
    expect(getVirtualDesktops()).toMatchObject({ count: 1, current: 0 });
    expect(wrapperOf(b)).toHaveStyle({ display: 'contents' });
    expect(tab('B')).not.toBeNull();
  });

  it('휴대폰 화면에는 가상 데스크탑이 없으므로 다른 데스크탑에 배정된 창도 보인다', async () => {
    mobile = true;
    await setup();
    const a = openWindow('A');
    act(() => { addDesktop(); switchDesktop(1); });
    expect(wrapperOf(a)).toHaveStyle({ display: 'contents' });
  });
});
