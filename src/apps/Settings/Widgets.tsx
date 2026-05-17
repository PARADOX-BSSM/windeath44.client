import React, { useState, useEffect, CSSProperties } from 'react';
import { usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';

// SectionTitle 위젯
export const SectionTitle = ({ text }: { text: string }) => {
  const t = tokens;
  const style: CSSProperties = {
    fontFamily: t.font.family,
    fontSize: t.font.size.lg,
    lineHeight: '15px',
    color: t.color.black,
    margin: 0,
    whiteSpace: 'pre',
  };
  
  return <p style={style}>{text}</p>;
};

// RadioGroup 위젯
interface RadioOption {
  value: string;
  label: string;
}

interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value: string;
  onChange?: (value: string) => void;
}

export const RadioGroup = ({ name, options, value, onChange }: RadioGroupProps) => {
  const t = tokens;
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {options.map((option) => (
        <div key={option.value} style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
          <div
            onClick={() => onChange?.(option.value)}
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: '18px', height: '18px', position: 'relative', flexShrink: 0 }}>
              <img
                src={value === option.value ? '/assets/radio/selected.svg' : '/assets/radio/unselected.svg'}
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
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange?.(option.value)}
              style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

// NumberInput 위젯
interface NumberInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayMultiplier?: number;
  onChange?: (value: number) => void;
}

export const NumberInput = ({ label, value, min, max, step, displayMultiplier = 1, onChange }: NumberInputProps) => {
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
    onChange?.(clampedValue);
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

// 커스텀 Checkbox 위젯 (기본 Checkbox와 스타일이 다름)
interface CustomCheckboxProps {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
}

export const CustomCheckbox = ({ label, checked, onChange }: CustomCheckboxProps) => {
  const t = tokens;
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '7.5px', width: '250px' }}>
      <div
        onClick={() => onChange?.(!checked)}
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
          {checked && (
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
        }}>{label}</p>
        <input
          type="checkbox"
          checked={checked}
          onChange={() => onChange?.(!checked)}
          style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
        />
      </div>
    </div>
  );
};

// 위젯 등록 함수
import { defaultRegistry } from '@windeath44/core/pdui';

export const registerSettingsWidgets = () => {
  // 이미 등록되었는지 확인
  if ((defaultRegistry as any)._settingsRegistered) return;
  (defaultRegistry as any)._settingsRegistered = true;
  
  defaultRegistry.register('SectionTitle', SectionTitle as unknown as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('RadioGroup', RadioGroup as unknown as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('NumberInput', NumberInput as unknown as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('Checkbox', CustomCheckbox as unknown as React.ComponentType<Record<string, unknown>>);
};