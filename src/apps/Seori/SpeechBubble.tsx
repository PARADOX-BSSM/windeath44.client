import { useLayoutEffect, useRef, useState } from 'react';
import { tokens } from '../../widgets/tokens';
import { getWorkArea } from '../../services/window/placement';
import { bubbleMaxWidth, layoutBubble, type BubbleLayout } from './bubbleLayout';
import type { Bubble } from './Script';

const t = tokens;

interface Layout extends BubbleLayout { maxWidth: number }

/**
 * 기존 클라이언트의 설이 말풍선. 설이 위 가운데에 뜨고, 화면 끝에서는 안쪽으로 밀려나며 꼬리는 설이를 가리킨다.
 * seoriX·seoriWidth는 작업 영역 기준 설이의 위치와 폭이다.
 */
export function SpeechBubble({ text, buttons, seoriX, seoriWidth }: Bubble & { seoriX: number; seoriWidth: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const area = getWorkArea().width;
    const maxWidth = bubbleMaxWidth(area);
    el.style.maxWidth = `${maxWidth}px`; // 잴 때부터 화면 폭에 맞춰 줄바꿈되게 한다
    setLayout({ ...layoutBubble(seoriX, seoriWidth, el.offsetWidth, area), maxWidth });
  }, [text, buttons, seoriX, seoriWidth]);

  return (
    <div
      ref={ref}
      role="status"
      style={{
        position: 'absolute', bottom: 'calc(100% + 20px)', left: layout?.left ?? 0,
        visibility: layout ? 'visible' : 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12,
        width: 'max-content', minWidth: 150, maxWidth: layout?.maxWidth, padding: 12, boxSizing: 'border-box',
        background: t.color.lightPrimary, border: `1.5px solid ${t.color.black}`, borderRadius: 8,
      }}
    >
      <p style={{
        margin: 0, fontFamily: t.font.family, fontSize: 16, lineHeight: '28px', color: t.color.black,
        textAlign: 'left', whiteSpace: 'pre-line', wordBreak: 'keep-all',
      }}>
        {text}
      </p>
      <div style={{
        display: 'flex', flexWrap: 'wrap', width: '100%', justifyContent: 'center', gap: 24,
        paddingTop: 8, borderTop: `1px solid ${t.color.black}`,
      }}>
        {buttons.map((button) => <BubbleButton key={button.label} {...button} />)}
      </div>
      <Tail at={layout?.tail ?? 0} />
    </div>
  );
}

/** 아래로 뻗은 꼬리. 바깥 삼각형이 테두리, 안쪽 삼각형이 바탕색이다. */
function Tail({ at }: { at: number }) {
  const triangle = (size: number, height: number, color: string, bottom: number) => (
    <span aria-hidden style={{
      position: 'absolute', bottom, left: at, transform: 'translateX(-50%)', width: 0, height: 0,
      borderLeft: `${size}px solid transparent`, borderTop: `${height}px solid ${color}`,
    }} />
  );
  return (
    <>
      {triangle(11, 10, t.color.black, -11)}
      {triangle(8, 8, t.color.lightPrimary, -8)}
    </>
  );
}

/** 모서리가 한 칸씩 깎인 작은 픽셀 버튼 */
function BubbleButton({ label, onClick }: Bubble['buttons'][number]) {
  const [hover, setHover] = useState(false);
  const dot = (x: string, y: string) => `linear-gradient(${t.color.black}, ${t.color.black}) ${x} ${y} / 1px 1px no-repeat`;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          display: 'block', padding: '4px 12px', border: `1px solid ${t.color.black}`, borderRadius: 0,
          background: hover ? t.color.darkPrimary : t.color.lightPrimary, cursor: 'pointer',
          fontFamily: t.font.family, fontSize: 12, color: t.color.black, whiteSpace: 'nowrap',
          clipPath: 'polygon(0 2px, 2px 2px, 2px 0, calc(100% - 2px) 0, calc(100% - 2px) 2px, 100% 2px, 100% calc(100% - 2px), calc(100% - 2px) calc(100% - 2px), calc(100% - 2px) 100%, 2px 100%, 2px calc(100% - 2px), 0 calc(100% - 2px))',
        }}
      >
        {label}
      </button>
      <span aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: [dot('1px', '1px'), dot('calc(100% - 1px)', '1px'), dot('1px', 'calc(100% - 1px)'), dot('calc(100% - 1px)', 'calc(100% - 1px)')].join(', '),
      }} />
    </span>
  );
}
