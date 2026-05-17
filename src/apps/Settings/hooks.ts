import { useState } from 'react';
import { deleteAccount } from '../../services/api/user';
import { getCookie, deleteCookie } from '../../services/api/cookie';

export const useDeleteAccount = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteUserAccount = async (userId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    
    try {
      await deleteAccount(userId);
      
      // 성공 시 쿠키 및 로컬 스토리지 정리
      deleteCookie('access_token');
      localStorage.removeItem('isLogIned');
      sessionStorage.setItem('hasBootedSession', 'false');
      
      setIsLoading(false);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : '계정 탈퇴 중 오류가 발생했습니다.');
      setIsLoading(false);
      return false;
    }
  };

  return {
    deleteUserAccount,
    isLoading,
    error,
  };
};

export const useUserInfo = () => {
  const [userInfo, setUserInfo] = useState<{ userId: string } | null>(null);
  
  const checkLoginStatus = () => {
    const token = getCookie('access_token');
    return !!token;
  };

  const loadUserInfo = async () => {
    // TODO: 실제 사용자 정보 로드 로직 구현
    // 현재는 임시로 쿠키에서 사용자 ID 확인
    const token = getCookie('access_token');
    if (token) {
      // 토큰에서 사용자 정보 추출 (실제 구현에서는 API 호출 필요)
      setUserInfo({ userId: 'temp-user-id' });
    }
  };

  return {
    userInfo,
    checkLoginStatus,
    loadUserInfo,
  };
};