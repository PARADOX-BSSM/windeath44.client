import { useSettings } from '../../services/settings/settings';
import { useSeori } from './Script';
import { SpeechBubble } from './SpeechBubble';

const BASE = { width: 98, height: 140 };
const TASKBAR_HEIGHT = 42;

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
      {bubble && <SpeechBubble {...bubble} seoriX={position.x} seoriWidth={width} />}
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
