import type React from 'react';
import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { useIsMobile } from '../../services/device/mobile';
import { SEORI_SCALE } from '../../services/settings/settings';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import type { SettingsModel } from './Script';

const t = tokens;
const useModel = () => usePduiData().settingsModel as SettingsModel;

const labelStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, cursor: 'pointer' };
const hintStyle: React.CSSProperties = { fontSize: 13, lineHeight: 1.5, color: '#6b4468', wordBreak: 'keep-all' };
/** 그림으로 대신 보여주되, 키보드와 화면 읽기 도구로 조작할 수 있게 남겨둔다. */
const hiddenInput: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', margin: 0 };

function Section({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 10, fontFamily: t.font.family, color: t.color.black }}>
      <h2 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10, padding: '0 8px' }}>{children}</div>
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label style={labelStyle}>
      <span className="choice" style={{ position: 'relative', width: 20, height: 20, background: '#fff', boxShadow: t.shadow.inset, display: 'grid', placeItems: 'center' }}>
        {checked && <img src="/assets/checkbox/check.svg" alt="" style={{ width: 12, height: 12 }} />}
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={hiddenInput} />
      </span>
      {label}
    </label>
  );
}

function ScreenRatioSetting() {
  const { settings, update } = useModel();
  return (
    <div role="radiogroup" aria-label="화면 비율" style={{ display: 'flex', gap: 24 }}>
      {(['4:3', '16:9'] as const).map((ratio) => {
        const selected = settings.screenRatio === ratio;
        return (
          <label key={ratio} style={labelStyle}>
            <span className="choice" style={{ position: 'relative', width: 18, height: 18 }}>
              <img src={`/assets/radio/${selected ? 'selected' : 'unselected'}.svg`} alt="" style={{ display: 'block', width: '100%' }} />
              <input type="radio" name="screenRatio" checked={selected} onChange={() => update({ screenRatio: ratio })} style={hiddenInput} />
            </span>
            {ratio}
          </label>
        );
      })}
    </div>
  );
}

function SeoriSetting() {
  const { settings, update } = useModel();
  return (
    <>
      <Check label="바탕화면에 설이 표시" checked={settings.showSeori} onChange={(showSeori) => update({ showSeori })} />
      <label style={{ ...labelStyle, opacity: settings.showSeori ? 1 : 0.5 }}>
        크기
        <input
          type="range" {...SEORI_SCALE} value={settings.seoriScale} disabled={!settings.showSeori}
          onChange={(e) => update({ seoriScale: Number(e.target.value) })}
          style={{ width: 160, accentColor: t.color.titleBar }}
        />
        {Math.round(settings.seoriScale * 100)}%
      </label>
    </>
  );
}

function NoticeSetting() {
  const { settings, update } = useModel();
  return (
    <Check label="부팅 시 공지사항 표시" checked={settings.showBootNotification} onChange={(showBootNotification) => update({ showBootNotification })} />
  );
}

function AccountSetting() {
  const { isLoggedIn, busy, leave } = useModel();
  return isLoggedIn
    ? <Button label="회원 탈퇴" onClick={leave} disabled={busy} />
    : <p style={hintStyle}>로그인하면 계정을 관리할 수 있습니다.</p>;
}

function LocalDataSetting() {
  const { resetLocalData } = useModel();
  return (
    <>
      <p style={hintStyle}>계정과 추모관 데이터는 이 브라우저에만 저장됩니다.</p>
      <Button label="데이터 초기화" onClick={resetLocalData} />
    </>
  );
}

/** 실제 서버에 연결했을 때는 로컬 데이터 항목을 숨긴다. */
function LocalOnly({ children }: { children?: React.ReactNode }) {
  return useModel().isLocalMode ? <>{children}</> : null;
}

/** 바탕화면이 없는 모바일에서는 효과가 없는 항목을 숨긴다. */
function DesktopOnly({ children }: { children?: React.ReactNode }) {
  return useIsMobile() ? null : <>{children}</>;
}

const widgets = {
  SettingsSection: Section,
  SettingsScreenRatio: ScreenRatioSetting,
  SettingsSeori: SeoriSetting,
  SettingsNotice: NoticeSetting,
  SettingsAccount: AccountSetting,
  SettingsLocalData: LocalDataSetting,
  SettingsLocalOnly: LocalOnly,
  SettingsDesktopOnly: DesktopOnly,
};

Object.entries(widgets).forEach(([name, widget]) => {
  defaultRegistry.register(name, widget as unknown as React.ComponentType<Record<string, unknown>>);
});
