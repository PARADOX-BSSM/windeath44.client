import { Button } from '../../../widgets/Button';
import { tokens } from '../../../widgets/tokens';
import { useMemorialModel } from '../Script';

export function MemorialMenuHeader() {
  return <h1 className="memorial-menu-title">최애의 사인(死因) <small>ver 0.1.0</small></h1>;
}

export function MemorialMenuBody() {
  const { items, selected, description, select, enter } = useMemorialModel('menu');
  return (
    <div className="memorial-menu-body">
      <p aria-live="polite">{description}</p>
      <div>
        {items.map((label, i) => (
          <button
            key={label}
            aria-pressed={selected === i}
            onClick={() => select(i)}
            onDoubleClick={() => enter(i)}
            style={{ boxShadow: selected === i ? tokens.shadow.buttonDown : tokens.shadow.buttonUp }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MemorialMenuFooter() {
  const { selected, enter } = useMemorialModel('menu');
  return (
    <div className="memorial-menu-footer">
      <Button label="입장하기" onClick={() => enter()} disabled={selected === null} style={{ minWidth: 180 }} />
    </div>
  );
}
