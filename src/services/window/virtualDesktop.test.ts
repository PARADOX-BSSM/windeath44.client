import {
  addDesktop, desktopOf, getVirtualDesktops, removeDesktop, resetVirtualDesktops, switchDesktop, syncWindows,
} from './virtualDesktop';

beforeEach(resetVirtualDesktops);

describe('가상 데스크탑', () => {
  it('처음엔 하나이고, 새 창은 지금 데스크탑에 속한다', () => {
    syncWindows(['a']);
    switchDesktop(1); // 범위 밖 → 무시
    expect(getVirtualDesktops()).toMatchObject({ count: 1, current: 0, assignment: { a: 0 } });
  });

  it('5개까지 늘고 1개 아래로 줄지 않는다', () => {
    for (let i = 0; i < 4; i++) expect(addDesktop()).toBe('added');
    expect(addDesktop()).toBe('max');
    for (let i = 0; i < 4; i++) expect(removeDesktop()).toBe('removed');
    expect(removeDesktop()).toBe('min');
  });

  it('전환한 뒤 연 창은 그 데스크탑에 속하고 앞 창은 그대로다', () => {
    syncWindows(['a']);
    addDesktop();
    switchDesktop(1);
    syncWindows(['a', 'b']);
    expect(getVirtualDesktops().assignment).toEqual({ a: 0, b: 1 });
    expect(desktopOf('c')).toBe(1);
  });

  it('마지막 데스크탑을 지우면 그 창은 앞 데스크탑으로, 보던 번호도 앞으로', () => {
    addDesktop();
    addDesktop();
    switchDesktop(2);
    syncWindows(['x']);
    expect(removeDesktop()).toBe('removed');
    expect(getVirtualDesktops()).toMatchObject({ count: 2, current: 1, assignment: { x: 1 } });
  });

  it('닫힌 창은 배정에서 사라진다', () => {
    syncWindows(['a', 'b']);
    syncWindows(['b']);
    syncWindows([]);
    expect(getVirtualDesktops().assignment).toEqual({});
  });
});
