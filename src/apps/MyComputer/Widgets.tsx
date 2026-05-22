import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import { useRef, useState, useCallback } from 'react';
import type React from 'react';

interface MemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
}

interface ChiefMemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
  characterName?: string;
  characterImage?: string;
}

const t = tokens;

const msgStyle: React.CSSProperties = {
  fontFamily: t.font.family,
  fontSize: 16,
  color: '#2e2e2e',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  textAlign: 'center',
  padding: 20,
  width: '100%',
  boxSizing: 'border-box',
};

function msg(text: string) {
  return <div style={msgStyle}>{text}</div>;
}

function ProfileCard() {
  const data = usePduiData();
  const isLoggedIn = data._isLoggedIn as boolean;
  const isEditMode = data._isEditMode as boolean;
  const editName = String(data._editName ?? '');
  const editProfileImage = String(data._editProfileImage ?? '');
  const userName = String(data.userName ?? '게스트');
  const userProfile = String(data.userProfile ?? '');
  const savingProfile = data._savingProfile as boolean;
  const setEditName = data._setEditName as ((v: string) => void) | undefined;
  const startEditMode = data._startEditMode as (() => void) | undefined;
  const cancelEditMode = data._cancelEditMode as (() => void) | undefined;
  const saveProfile = data._saveProfile as (() => void) | undefined;
  const startCropping = data._startCropping as ((src: string) => void) | undefined;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayName = isEditMode ? editName : userName;
  const displayImage = isEditMode ? editProfileImage : userProfile;

  const handleImageClick = useCallback(() => {
    if (isEditMode && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [isEditMode]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          startCropping?.(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [startCropping]);

  if (!isLoggedIn) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: t.spacing.widgetGap }}>
        <div style={{
          width: t.spacing.profileCardSize,
          height: t.spacing.profileCardSize,
          background: '#eee',
          border: `${t.spacing.profileBorder} solid ${t.color.titleBar}`,
        }} />
        <p style={{ fontFamily: t.font.family, fontSize: t.font.size.lg, color: t.color.black, margin: 0 }}>
          게스트
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: t.spacing.widgetGap }}>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <div
        onClick={handleImageClick}
        style={{
          width: t.spacing.profileCardSize,
          height: t.spacing.profileCardSize,
          backgroundColor: '#eee',
          backgroundImage: displayImage ? `url(${displayImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `${t.spacing.profileBorder} solid ${t.color.titleBar}`,
          cursor: isEditMode ? 'pointer' : 'default',
        }}
      />
      {isEditMode ? (
        <input
          value={editName}
          onChange={(e) => setEditName?.(e.target.value)}
          placeholder="이름 입력"
          style={{
            fontFamily: t.font.family,
            fontSize: t.font.size.lg,
            textAlign: 'center',
            border: `1px solid ${t.color.titleBar}`,
            background: '#fff',
            padding: '4px 8px',
            outline: 'none',
            width: 116,
            boxSizing: 'border-box',
          }}
        />
      ) : (
        <p style={{ fontFamily: t.font.family, fontSize: t.font.size.lg, color: t.color.black, margin: 0 }}>
          {displayName}
        </p>
      )}
      {isEditMode ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
          <Button label="저장" onClick={saveProfile} disabled={savingProfile} style={{ width: 116 }} />
          <Button label="취소" onClick={cancelEditMode} style={{ width: 116 }} />
        </div>
      ) : (
        <Button label="프로필 수정" onClick={startEditMode} style={{ width: 116 }} />
      )}
    </div>
  );
}

const inputsWrapper: React.CSSProperties = {
  margin: '1px 0 0 1px',
  width: '100%',
  maxWidth: '100%',
  height: '100%',
  padding: 8,
  outline: 'none',
  borderColor: '#dcafdd',
  borderStyle: 'solid',
  borderWidth: '1.8px',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
  overflowY: 'auto',
  overflowX: 'hidden',
  flexWrap: 'wrap',
};

const inputsListWrapper: React.CSSProperties = {
  margin: '1px 0 0 1px',
  width: '100%',
  maxWidth: '100%',
  height: '100%',
  outline: 'none',
  borderColor: '#dcafdd',
  borderStyle: 'solid',
  borderWidth: '1.8px',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
  overflowY: 'auto',
  overflowX: 'hidden',
  flexWrap: 'wrap',
};

function RecentMemorials() {
  const data = usePduiData();
  const items = data._recentMemorials as MemorialItem[] | undefined;
  const hasNext = data._hasNextTracing as boolean;
  const loadMore = data._loadMoreTracing as (() => void) | undefined;

  if (!data._isLoggedIn) return <div style={{ ...inputsWrapper }}>{msg('로그인 후 이용할 수 있습니다.')}</div>;
  if (data._loading) return <div style={{ ...inputsWrapper }}>{msg('로딩 중...')}</div>;
  if (!items || items.length === 0) return <div style={{ ...inputsWrapper }}>{msg('방문한 추모관이 없습니다.')}</div>;

  return (
    <div style={{ ...inputsWrapper, display: 'flex', gap: 24 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img src="/assets/apps/memorial.svg" alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
          <span style={{ fontFamily: t.font.family, fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>
            {item.name}
          </span>
        </div>
      ))}
      {hasNext && (
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '4px 0' }}>
          <Button label="더보기" onClick={loadMore} style={{ width: '100%' }} />
        </div>
      )}
    </div>
  );
}

function ChiefMemorials() {
  const data = usePduiData();
  const items = data._chiefMemorials as ChiefMemorialItem[] | undefined;

  if (!data._isLoggedIn) return <div style={{ ...inputsListWrapper }}>{msg('로그인 후 이용할 수 있습니다.')}</div>;
  if (data._loading) return <div style={{ ...inputsListWrapper }}>{msg('로딩 중...')}</div>;
  if (!items || items.length === 0) return <div style={{ ...inputsListWrapper }}>{msg('상주 추모관이 없습니다.')}</div>;

  return (
    <div style={{ ...inputsListWrapper, display: 'flex', flexDirection: 'column' }}>
      {items.map((item) => (
        <div
          key={item.memorialId}
          style={{
            display: 'flex',
            padding: '12px 16px',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#fff',
            borderBottom: '1px solid #000',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <img
              src={item.characterImage || '/assets/apps/memorial.svg'}
              alt=""
              style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
              draggable={false}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontFamily: t.font.family, fontSize: 14, color: '#2e2e2e', fontWeight: 600 }}>
                {item.characterName || item.name}의 추모관
              </span>
              <span style={{ fontFamily: t.font.family, fontSize: 11, color: '#666' }}>
                추모관 ID: {item.memorialId}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <Button label="방문" style={{ width: 60, fontSize: 12 } as React.CSSProperties} />
            <Button label="수정 요청 관리" style={{ width: 120, fontSize: 12 } as React.CSSProperties} />
          </div>
        </div>
      ))}
    </div>
  );
}

function AuthButton({ style, onClick }: { style?: React.CSSProperties; onClick?: () => void }) {
  const data = usePduiData();
  const label = data._isLoggedIn ? '로그아웃' : '로그인';
  return <Button label={label} onClick={onClick} style={style} />;
}

function ImageCropper() {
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

let _registered = false;
export function registerMyComputerWidgets() {
  if (_registered) return;
  _registered = true;
  defaultRegistry.register('ProfileCard', ProfileCard as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('RecentMemorials', RecentMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('ChiefMemorials', ChiefMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthButton', AuthButton as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('ImageCropper', ImageCropper as React.ComponentType<Record<string, unknown>>);
}
