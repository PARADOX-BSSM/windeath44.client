const u = (v: number, unit: 'vw' | 'vh' = 'vw') => `calc(${v} * var(--${unit}))`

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
  font: {
    family: "'Galmuri11', sans-serif",
    size: {
      sm: u(11, 'vh'),
      md: u(13, 'vh'),
      lg: u(16, 'vh'),
      xl: u(20, 'vh'),
    },
    lineHeight: {
      sm: 'normal',
      md: 'normal',
      lg: 'normal',
    },
  },
  size: {
    inputHeight: u(30, 'vh'),
    dropdownBtnWidth: u(18, 'vh'),
    dropdownBtnHeight: u(18, 'vh'),
    chromeBtn: u(22, 'vh'),
    chromeTitleBar: u(28, 'vh'),
    chromeBorder: u(2, 'vh'),
    chromeIcon: u(18, 'vh'),
    chromeIconSmall: u(12, 'vh'),
    chromeTitleFont: u(20, 'vh'),
    chromeIconHeight: u(16, 'vh'),
  },
  spacing: {
    inputPaddingX: u(8),
    inputPaddingY: u(5, 'vh'),
    buttonPaddingX: u(16),
    buttonPaddingY: u(6, 'vh'),
    labelGap: u(4),
    fieldGap: u(6, 'vh'),
    windowPadding: u(8, 'vh'),
    windowGap: u(10, 'vh'),
    widgetGap: u(6, 'vh'),
    iconSize: u(32, 'vh'),
    iconContainer: u(48, 'vh'),
    profileCardSize: u(78, 'vh'),
    profileBorder: u(2, 'vh'),
    gridItemWidth: u(58, 'vh'),
    borderWidth: u(1.2, 'vh'),
    borderWidthLg: u(1.8, 'vh'),
  },
  shadow: {
    buttonUp:
      'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
    buttonDown:
      'inset -1px -1px 0 0 #fff, inset 1px 1px 0 0 #2e2e2e, inset -2px -2px 0 0 #ffbbf5, inset 2px 2px 0 0 #dcafdd',
    buttonPrimary:
      'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
    buttonSecondary:
      'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
    windowFrame:
      'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 white, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
    inset:
      'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 white, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 #ffbbf5',
    insetDropdown:
      'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 #dcafdd, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 white',
    dropdownBtn:
      'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 #ffd3fb, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 white',
  },
} as const
