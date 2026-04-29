export const tokens = {
  color: {
    black: '#2e2e2e',
    white: '#ffffff',
    primary: '#ff8ef6',
    lightPrimary: '#ffd3fb',
    darkPrimary: '#dcafdd',
    secondary: '#ffbbf5',
    titleBar: '#e774dd',
    titleBarBg: '#ffd3fb',
    titleText: '#e774dd',
  },
  border: {
    width: 2,
  },
  font: {
    family: "'Galmuri11', sans-serif",
    size: {
      sm: 11,
      md: 16.5,
      lg: 20,
      xl: 24.75,
    },
    lineHeight: {
      sm: 10,
      md: 15,
      lg: 22.5,
    },
  },
  spacing: {
    inputPaddingX: 8,
    inputPaddingY: 7,
    buttonPaddingX: 16,
    buttonPaddingY: 6,
    labelGap: 5,
    fieldGap: 7.5,
    windowPadding: 10,
    windowGap: 12,
  },
  size: {
    inputHeight: 22,
    dropdownBtnWidth: 16,
    dropdownBtnHeight: 18,
  },
  shadow: {
    inset:
      'inset -1px -1px 0 0 white, inset 1px 1px 0 0 var(--black, #2e2e2e), inset -2px -2px 0 0 var(--darkprimary, #dcafdd), inset 2px 2px 0 0 var(--darkprimary, #dcafdd)',
    insetDropdown:
      'inset -1px -1px 0 0 white, inset 1px 1px 0 0 var(--black, #2e2e2e), inset -2px -2px 0 0 var(--darkprimary, #dcafdd), inset 2px 2px 0 0 var(--darkprimary, #dcafdd)',
    dropdownBtn:
      'inset -1px -1px 0 0 var(--black, #2e2e2e), inset 1px 1px 0 0 var(--lightprimary, #ffd3fb), inset -2px -2px 0 0 var(--darkprimary, #dcafdd), inset 2px 2px 0 0 white',
    buttonPrimary:
      'inset -1px -1px 0 0 var(--black, #2e2e2e), inset 1px 1px 0 0 var(--black, #2e2e2e), inset -2px -2px 0 0 var(--black, #2e2e2e), inset 2px 2px 0 0 white, inset -3px -3px 0 0 var(--darkprimary, #dcafdd), inset 3px 3px 0 0 var(--secondary, #ffbbf5)',
    buttonSecondary:
      'inset -1px -1px 0 0 var(--black, #2e2e2e), inset 1px 1px 0 0 white, inset -2px -2px 0 0 var(--darkprimary, #dcafdd), inset 2px 2px 0 0 var(--secondary, #ffbbf5)',
    windowFrame:
      'inset -1px -1px 0 0 var(--black, #2e2e2e), inset 1px 1px 0 0 white, inset -2px -2px 0 0 var(--darkprimary, #dcafdd), inset 2px 2px 0 0 var(--secondary, #ffbbf5)',
    windowBorder: `2px solid var(--primary, #ff8ef6)`,
  },
} as const
