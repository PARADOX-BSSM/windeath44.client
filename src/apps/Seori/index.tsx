import { useSettings } from '../../services/settings/settings';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import { useSeori, type Bubble } from './Script';

const t = tokens;
const BASE = { width: 98, height: 140 };
const TASKBAR_HEIGHT = 42;
const BUBBLE_WIDTH = 300;

export const appManifest = {
  id: 'app.seori',
  name: 'Seori',
  displayName: '설이',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'shell' as const,
  shellRole: 'mascot',
  priority: 'low' as const,
  autoStart: true,
  dependencies: ['app.discover'],
  get component() { return SeoriApp; },
};

export function SeoriApp() {
  const { showSeori, seoriScale } = useSettings();
  return showSeori ? <Seori width={BASE.width * seoriScale} height={BASE.height * seoriScale} /> : null;
}

function Seori({ width, height }: { width: number; height: number }) {
  const { position, pose, bubble, greet, onPointerDown } = useSeori(width, height);

  return (
    <div style={{ position: 'absolute', left: position.x, bottom: TASKBAR_HEIGHT + position.y, width, height, zIndex: 2 }}>
      {bubble && <SpeechBubble {...bubble} side={position.x + width < BUBBLE_WIDTH ? 'left' : 'right'} />}
      <button
        aria-label="설이에게 말 걸기"
        onPointerDown={onPointerDown}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') greet(); }}
        style={{ width: '100%', height: '100%', cursor: pose === 'holding' ? 'grabbing' : 'grab', touchAction: 'none' }}
      >
        <img src={`/assets/seori/${pose}.png`} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
      </button>
    </div>
  );
}

/** side는 설이의 어느 쪽에 맞춰 펼칠지. 화면 왼쪽 끝에서는 오른쪽으로 펼친다. */
function SpeechBubble({ text, buttons, side }: Bubble & { side: 'left' | 'right' }) {
  return (
    <div
      role="status"
      style={{
        position: 'absolute', bottom: 'calc(100% + 10px)', [side]: 0, width: BUBBLE_WIDTH, padding: 14,
        background: '#fff', border: `2px solid ${t.color.titleBar}`, fontFamily: t.font.family, fontSize: 14, lineHeight: 1.5,
        color: t.color.black, whiteSpace: 'pre-line', wordBreak: 'keep-all',
      }}
    >
      {text}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6, marginTop: 10 }}>
        {buttons.map((button) => (
          <Button key={button.label} label={button.label} onClick={button.onClick} style={{ fontSize: 13, padding: '5px 12px' }} />
        ))}
      </div>
    </div>
  );
}
