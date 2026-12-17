import { useState } from 'react';
import type { MemorialView } from '../Views';
import type { MemorialContext } from './context';

interface MenuItem {
  label: string;
  description: string;
  view: MemorialView;
  loginRequired?: boolean;
}

const INTRO = '최애의 사인(死因)은 작품 내에서 사망한 애니메이션 캐릭터를 추모하는 공간입니다.\n\n오른쪽에서 하고 싶은 일을 골라주세요.';

const ITEMS: MenuItem[] = [
  { label: '추모관 보러가기', view: 'search', description: '캐릭터를 검색하여 추모관을 둘러볼 수 있습니다.\n\n절을 올리고 추모글을 남겨보세요.' },
  { label: '추모관 신청', view: 'apply', loginRequired: true, description: '최애의 사인(死因)에 존재하지 않는 추모관을 신청할 수 있습니다.\n\n운영자가 승인하면 추모관이 열립니다.' },
  { label: '추모관 신청 목록', view: 'applications', description: '다른 사용자들이 신청한 추모관을 확인하고 응원할 수 있습니다.' },
  { label: '내 추모관 관리', view: 'chief', loginRequired: true, description: '상주로 있는 추모관의 수정 요청을 확인합니다.\n\n추모관을 만들었거나 절을 가장 많이 한 세 명이 상주가 됩니다.' },
];

export interface MenuModel {
  items: string[];
  selected: number | null;
  description: string;
  select: (index: number) => void;
  enter: (index?: number) => void;
}

export function useMenu({ openWindow, requireLogin }: MemorialContext): MenuModel {
  const [selected, setSelected] = useState<number | null>(null);
  return {
    items: ITEMS.map((item) => item.label),
    selected,
    description: selected === null ? INTRO : ITEMS[selected].description,
    select: setSelected,
    enter: (index = selected ?? -1) => {
      const item = ITEMS[index];
      if (!item || (item.loginRequired && !requireLogin())) return;
      openWindow(item.label, { view: item.view });
    },
  };
}
