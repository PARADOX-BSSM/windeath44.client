import React, { useState, useEffect, CSSProperties } from 'react';
import { tokens } from '../../widgets/tokens';
import { SettingItem, SettingsState, RadioOption, NumberInputConfig } from './types';

interface NumberInputItemProps {
  label: string;
  value: number;
  min: number;
  max: number;
  displayMultiplier: number;
  onChange: (value: number) => void;
}

export const NumberInputItem = ({ label, value, min, max, displayMultiplier, onChange }: NumberInputItemProps) => {
  const [localValue, setLocalValue] = useState((value * displayMultiplier).toFixed(1));
  const t = tokens;

  // 외부 값이 변경되면 로컬 값 업데이트
  useEffect(() => {
    setLocalValue((value * displayMultiplier).toFixed(1));
  }, [value, displayMultiplier]);

  const handleBlur = () => {
    const numValue = parseFloat(localValue) / displayMultiplier;
    if (isNaN(numValue)) {
      // 유효하지 않은 값이면 원래 값으로 복원
      setLocalValue((value * displayMultiplier).toFixed(1));
      return;
    }
    const clampedValue = Math.max(min, Math.min(max, numValue));
    onChange(clampedValue);
    setLocalValue((clampedValue * displayMultiplier).toFixed(1));
  };

  const inputStyle: CSSProperties = {
    width: '80px',
    height: t.size.inputHeight,
    padding: `${t.spacing.inputPaddingY} ${t.spacing.inputPaddingX}`,
    fontFamily: t.font.family,
    fontSize: t.font.size.sm,
    lineHeight: t.font.lineHeight.sm,
    color: t.color.black,
    background: t.color.white,
    border: 'none',
    boxShadow: t.shadow.inset,
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
      <p style={{
        fontFamily: t.font.family,
        fontSize: t.font.size.lg,
        lineHeight: '15px',
        color: t.color.black,
        margin: 0,
        whiteSpace: 'pre',
      }}>{label}</p>
      <div onBlur={handleBlur}>
        <input
          type="text"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          style={inputStyle}
        />
      </div>
    </div>
  );
};

interface SettingInputProps {
  item: SettingItem;
  settings: SettingsState;
  onValueChange: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
  onToggle: (key: keyof SettingsState) => void;
  onButtonClick?: (item: SettingItem) => void;
}

export const SettingInput = ({ item, settings, onValueChange, onToggle, onButtonClick }: SettingInputProps) => {
  const t = tokens;

  if (item.type === 'radio' && item.options) {
    return (
      <>
        {item.options.map((option) => (
          <div key={String(option.value)} style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
            <div
              onClick={() => onValueChange(item.key, option.value)}
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <div style={{ width: '18px', height: '18px', position: 'relative', flexShrink: 0 }}>
                <img
                  src={settings[item.key] === option.value ? '/assets/radio/selected.svg' : '/assets/radio/unselected.svg'}
                  alt={`${option.label} radio`}
                  draggable={false}
                  style={{ display: 'block', width: '100%', height: '100%', maxWidth: 'none', userSelect: 'none' }}
                />
              </div>
              <p style={{
                fontFamily: t.font.family,
                fontSize: t.font.size.lg,
                lineHeight: '15px',
                color: t.color.black,
                margin: 0,
                whiteSpace: 'pre',
              }}>{option.label}</p>
              <input
                type="radio"
                name={item.key}
                value={String(option.value)}
                checked={settings[item.key] === option.value}
                onChange={() => onValueChange(item.key, option.value)}
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
              />
            </div>
          </div>
        ))}
      </>
    );
  }

  if (item.type === 'checkbox') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
        <div
          onClick={() => onToggle(item.key)}
          style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            cursor: 'pointer',
          }}
        >
          <div style={{
            width: '19.5px',
            height: '19.5px',
            background: t.color.white,
            position: 'relative',
            flexShrink: 0,
            boxShadow: t.shadow.inset,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {Boolean(settings[item.key]) && (
              <img
                src="/assets/checkbox/check.svg"
                alt="check"
                draggable={false}
                style={{ width: '12px', height: '12px', display: 'block', userSelect: 'none' }}
              />
            )}
          </div>
          <p style={{
            fontFamily: t.font.family,
            fontSize: t.font.size.lg,
            lineHeight: '15px',
            color: t.color.black,
            margin: 0,
            whiteSpace: 'pre',
          }}>{item.label}</p>
          <input
            type="checkbox"
            checked={Boolean(settings[item.key])}
            onChange={() => onToggle(item.key)}
            style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
          />
        </div>
      </div>
    );
  }

  if (item.type === 'number' && item.numberConfig) {
    const { min, max, displayMultiplier = 1 } = item.numberConfig;
    return (
      <NumberInputItem
        label={item.label}
        value={settings[item.key] as number}
        min={min}
        max={max}
        displayMultiplier={displayMultiplier}
        onChange={(value) => onValueChange(item.key, value as SettingsState[typeof item.key])}
      />
    );
  }

  if (item.type === 'button') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
        <button
          type="button"
          onClick={() => onButtonClick?.(item)}
          style={{
            width: item.width || '80px',
            height: '36px',
            fontFamily: t.font.family,
            fontSize: '16px',
            lineHeight: '15px',
            color: t.color.black,
            background: t.color.lightPrimary,
            border: 'none',
            boxShadow: t.shadow.buttonUp,
            cursor: 'pointer',
            padding: '6px 12px',
          }}
        >
          {item.label}
        </button>
      </div>
    );
  }

  return null;
};