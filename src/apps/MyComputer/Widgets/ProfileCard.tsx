import { useRef, useCallback } from 'react';
import { usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../../widgets/tokens';
import { Button } from '../../../widgets/Button';
import type React from 'react';

const t = tokens;

export function ProfileCard() {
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

export function AuthButton({ style, onClick }: { style?: React.CSSProperties; onClick?: () => void }) {
  const data = usePduiData();
  const label = data._isLoggedIn ? '로그아웃' : '로그인';
  return <Button label={label} onClick={onClick} style={style} />;
}
