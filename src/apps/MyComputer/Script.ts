import { useState, useEffect, useMemo, useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import {
  fetchMemorialTracing,
  fetchMyChiefMemorials,
  fetchMemorialsByIds,
} from '../../services/api/memorial';
import { fetchUser, type UserData } from '../../services/api/user';
import { updateUserName, updateUserProfile } from './api';

interface CharacterData {
  characterId: number;
  name: string;
  imageUrl: string;
}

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

export function useMyComputerScript() {
  const kernel = useKernel();
  const [loggedIn, setLoggedIn] = useState(false);
  const [profile, setProfile] = useState<UserData | null>(null);
  const [recentMemorials, setRecentMemorials] = useState<MemorialItem[]>([]);
  const [chiefMemorials, setChiefMemorials] = useState<ChiefMemorialItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editProfileImage, setEditProfileImage] = useState('');
  const [originalProfileImage, setOriginalProfileImage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [imageSrc, setImageSrc] = useState('');
  const [isCropping, setIsCropping] = useState(false);

  const [hasNextTracing, setHasNextTracing] = useState(false);
  const [tracingCursor, setTracingCursor] = useState<string | undefined>(undefined);
  useEffect(() => {
    const token = kernel.bus.subscribe('auth:state', (event) => {
      const data = event.payload as { isLoggedIn: boolean };
      setLoggedIn(data.isLoggedIn);
    });
    kernel.bus.publish('auth:request-state', 0, {});
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  const fetchCharacterMap = useCallback(async (characterIds: number[]): Promise<Map<number, CharacterData>> => {
    const characterMap = new Map<number, CharacterData>();
    await Promise.all(characterIds.map(async (id) => {
      try {
        const res = await api.get(`${apiUrls.anime}/characters/${id}`);
        characterMap.set(id, res.data.data || res.data);
      } catch { /* ignore */ }
    }));
    return characterMap;
  }, []);

  const loadData = useCallback(async () => {
    if (!loggedIn) {
      setProfile(null);
      setRecentMemorials([]);
      setChiefMemorials([]);
      return;
    }

    setLoading(true);
    try {
      const userData = await fetchUser();
      setProfile(userData);
      setEditName(userData.name || '');
      setEditProfileImage(userData.profile || '');
      setOriginalProfileImage(userData.profile || '');

      const tracingResponse = await fetchMemorialTracing({ size: 6 });
      const tracingContent = tracingResponse.data?.data || tracingResponse.data || [];
      const tracingItems: Array<{ memorialId: number; viewedAt?: number }> = Array.isArray(tracingContent) ? tracingContent : [];

      setHasNextTracing(tracingResponse.data?.hasNext ?? false);

      if (tracingItems.length > 0) {
        if (tracingItems[tracingItems.length - 1].viewedAt != null) {
          setTracingCursor(String(tracingItems[tracingItems.length - 1].viewedAt));
        }

        const memorialIds = [...new Set(tracingItems.map(item => item.memorialId))];
        const memorialsData = await fetchMemorialsByIds(memorialIds);
        const memorials: Array<{ memorialId: number; characterId: number }> = memorialsData.data || memorialsData || [];

        const characterIds = [...new Set(memorials.map(m => m.characterId))];
        const characterMap = await fetchCharacterMap(characterIds);

        setRecentMemorials(memorials.map(m => ({
          memorialId: m.memorialId,
          name: characterMap.get(m.characterId)?.name ?? `#${m.memorialId}`,
          characterId: m.characterId,
        })));
      }

      const chiefResponse = await fetchMyChiefMemorials();
      const chiefIdsRaw: unknown = chiefResponse.data;
      const chiefIds: number[] = Array.isArray(chiefIdsRaw)
        ? chiefIdsRaw.map((id: unknown) => Number(id))
        : [];

      if (chiefIds.length > 0) {
        const memorialsRes = await fetchMemorialsByIds(chiefIds);
        const memorialsList: Array<{ memorialId: number; characterId: number }> = memorialsRes.data || memorialsRes || [];
        const characterIds = [...new Set(memorialsList.map(m => m.characterId))];
        const characterMap = await fetchCharacterMap(characterIds);

        setChiefMemorials(memorialsList.map(m => {
          const char = characterMap.get(m.characterId);
          return {
            memorialId: m.memorialId,
            name: `#${m.memorialId}`,
            characterId: m.characterId,
            characterName: char?.name,
            characterImage: char?.imageUrl,
          };
        }));
      }
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  }, [loggedIn, fetchCharacterMap]);

  useEffect(() => { loadData(); }, [loadData]);

  const loadMoreTracing = useCallback(async () => {
    if (!tracingCursor) return;
    try {
      const tracingResponse = await fetchMemorialTracing({ size: 6, cursor: Number(tracingCursor) });
      const tracingContent = tracingResponse.data?.data || tracingResponse.data || [];
      const tracingItems: Array<{ memorialId: number; viewedAt?: number }> = Array.isArray(tracingContent) ? tracingContent : [];

      setHasNextTracing(tracingResponse.data?.hasNext ?? false);

      if (tracingItems.length > 0) {
        if (tracingItems[tracingItems.length - 1].viewedAt != null) {
          setTracingCursor(String(tracingItems[tracingItems.length - 1].viewedAt));
        }

        const memorialIds = [...new Set(tracingItems.map(item => item.memorialId))];
        const memorialsData = await fetchMemorialsByIds(memorialIds);
        const memorials: Array<{ memorialId: number; characterId: number }> = memorialsData.data || memorialsData || [];

        const characterIds = [...new Set(memorials.map(m => m.characterId))];
        const characterMap = await fetchCharacterMap(characterIds);

        setRecentMemorials(prev => [
          ...prev,
          ...memorials.map(m => ({
            memorialId: m.memorialId,
            name: characterMap.get(m.characterId)?.name ?? `#${m.memorialId}`,
            characterId: m.characterId,
          })),
        ]);
      }
    } catch { /* ignore */ }
  }, [tracingCursor, fetchCharacterMap]);

  const startEditMode = useCallback(() => {
    if (!loggedIn) return;
    setIsEditMode(true);
  }, [loggedIn]);

  const cancelEditMode = useCallback(() => {
    setIsEditMode(false);
    setEditName(profile?.name || '');
    setEditProfileImage(originalProfileImage);
    setIsCropping(false);
  }, [profile, originalProfileImage]);

  const saveProfile = useCallback(async () => {
    if (!editName.trim()) {
      kernel.bus.publish('alert:show', 0, { text: '이름을 입력해주세요.', icon: '/assets/apps/black_stone.svg' });
      return;
    }

    const nameChanged = editName !== profile?.name;
    const profileChanged = editProfileImage !== originalProfileImage;

    if (!nameChanged && !profileChanged) {
      setIsEditMode(false);
      return;
    }

    setSavingProfile(true);
    try {
      if (nameChanged) {
        await updateUserName({ name: editName.trim() });
      }
      if (profileChanged) {
        await updateUserProfile({ profile: editProfileImage });
      }
      kernel.bus.publish('alert:show', 0, { text: '프로필이 성공적으로 수정되었습니다.', icon: '/assets/apps/black_stone.svg' });
      setIsEditMode(false);
      setOriginalProfileImage(editProfileImage);
      const userData = await fetchUser();
      setProfile(userData);
    } catch {
      kernel.bus.publish('alert:show', 0, { text: '프로필 수정 중 오류가 발생했습니다.', icon: '/assets/apps/black_stone.svg' });
    } finally {
      setSavingProfile(false);
    }
  }, [editName, editProfileImage, originalProfileImage, profile, kernel]);

  const startCropping = useCallback((src: string) => {
    setImageSrc(src);
    setIsCropping(true);
  }, []);

  const confirmCrop = useCallback((croppedImage: string) => {
    setEditProfileImage(croppedImage);
    setIsCropping(false);
  }, []);

  const cancelCrop = useCallback(() => {
    setIsCropping(false);
  }, []);

  const handlers = useMemo(() => ({
    authAction: () => {
      if (loggedIn) kernel.bus.publish('auth:logout', 0, {});
      else kernel.bus.publish('auth:show', 0, {});
    },
  }), [loggedIn, kernel]);

  const data = useMemo(() => ({
    userName: profile?.name ?? (loggedIn ? '로딩 중...' : '게스트'),
    userProfile: profile?.profile ?? '',
    _isLoggedIn: loggedIn,
    _loading: loading,
    _savingProfile: savingProfile,
    _isEditMode: isEditMode,
    _editName: editName,
    _editProfileImage: editProfileImage,
    _setEditName: setEditName,
    _startEditMode: startEditMode,
    _cancelEditMode: cancelEditMode,
    _saveProfile: saveProfile,
    _startCropping: startCropping,
    _confirmCrop: confirmCrop,
    _cancelCrop: cancelCrop,
    _isCropping: isCropping,
    _imageSrc: imageSrc,
    _recentMemorials: recentMemorials,
    _chiefMemorials: chiefMemorials,
    _hasNextTracing: hasNextTracing,
    _loadMoreTracing: loadMoreTracing,
  }), [
    profile, loggedIn, loading, savingProfile, isEditMode, editName,
    editProfileImage, startEditMode, cancelEditMode, saveProfile,
    startCropping, confirmCrop, cancelCrop, isCropping, imageSrc,
    recentMemorials, chiefMemorials, hasNextTracing, loadMoreTracing,
  ]);

  return { handlers, data };
}
