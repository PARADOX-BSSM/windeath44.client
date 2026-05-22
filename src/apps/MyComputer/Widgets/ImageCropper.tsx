import { useRef, useState, useCallback } from 'react';
import { usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../../widgets/tokens';
import { Button } from '../../../widgets/Button';
import type React from 'react';

const t = tokens;

export function ImageCropper() {
  const data = usePduiData();
  const isCropping = data._isCropping as boolean;
  const imageSrc = String(data._imageSrc ?? '');
  const confirmCrop = data._confirmCrop as ((cropped: string) => void) | undefined;
  const cancelCrop = data._cancelCrop as (() => void) | undefined;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const cropSize = 200;

  const handleConfirm = useCallback(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = cropSize;
    canvas.height = cropSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(imgEl, cropPos.x, cropPos.y, cropSize, cropSize, 0, 0, cropSize, cropSize);
    confirmCrop?.(canvas.toDataURL('image/png'));
  }, [imgEl, cropPos, confirmCrop]);

  if (!isCropping) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
    }}>
      <div style={{
        background: '#fff', padding: 20, display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 12, border: `2px solid ${t.color.titleBar}`,
      }}>
        <div style={{ fontFamily: t.font.family, fontSize: 16 }}>프로필 이미지 자르기</div>
        <div style={{ position: 'relative', overflow: 'hidden', width: 300, height: 300, border: '1px solid #ccc' }}>
          <img
            src={imageSrc}
            alt="crop"
            onLoad={(e) => setImgEl(e.currentTarget)}
            draggable={false}
            style={{ position: 'absolute', left: cropPos.x, top: cropPos.y, maxWidth: 'none', cursor: 'move' }}
            onMouseDown={(e) => {
              const startX = e.clientX - cropPos.x;
              const startY = e.clientY - cropPos.y;
              const onMove = (ev: MouseEvent) => {
                setCropPos({
                  x: Math.min(0, Math.max(300 - (imgEl?.width ?? 300), ev.clientX - startX)),
                  y: Math.min(0, Math.max(300 - (imgEl?.height ?? 300), ev.clientY - startY)),
                });
              };
              const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
              window.addEventListener('mousemove', onMove);
              window.addEventListener('mouseup', onUp);
            }}
          />
          <div style={{
            position: 'absolute',
            left: 50, top: 50,
            width: cropSize, height: cropSize,
            border: '2px dashed #e774dd',
            pointerEvents: 'none',
          }} />
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <Button label="확인" onClick={handleConfirm} />
          <Button label="취소" onClick={cancelCrop} />
        </div>
      </div>
    </div>
  );
}
