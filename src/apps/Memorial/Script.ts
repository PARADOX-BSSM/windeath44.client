import { useState, useCallback, useMemo, useEffect } from 'react';
import type React from 'react';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import type { WindowManagerContextValue } from '@windeath44/core/window';
import { showAlert, showModal } from '../Alert';
import type { View } from './Views';
import type { MemorialData } from '../../services/api/memorial';
import type { CharacterData } from '../../services/api/anime';
import type { MemorialCommentData } from '../../services/api/memorial/comments';
import type { MemorialPullRequestData } from '../../services/api/memorial';
import {
  fetchMemorial,
  postMemorialCommit,
  postMemorialPullRequest,
  fetchMemorialPullRequests,
  getPullRequestDiff,
  mergeMemorialPullRequest,
  resolveMemorialPullRequest,
  rejectMemorialPullRequest,
  fetchMyChiefMemorials,
  fetchMemorialChiefs,
  memorialBow,
  getBowStatus,
  getBowByUserId,
  countBowsByMemorialId,
} from '../../services/api/memorial';
import { fetchCharacter, fetchAnime } from '../../services/api/anime';
import { fetchAnimesByName, fetchIntegratedCharactersOffset, fetchMemorialsByCharacters } from './api';
import { fetchUser, fetchUsersByIds } from '../../services/api/user';
import {
  fetchMemorialComments,
  writeComment,
  deleteComment,
  toggleCommentLike,
} from '../../services/api/memorial/comments';
import {
  fetchMemorialApplications,
  fetchMyMemorialApplications,
  approveMemorialApplication,
  rejectMemorialApplication,
  deleteMemorialApplication,
  applyMemorial,
  updateMemorialApplication,
  likeMemorialApplication,
  unlikeMemorialApplication,
} from '../../services/api/memorial/application';
import { getCookie } from '../../services/api/cookie';

export function useMemorialScript(
  view: View,
  setView: (v: View) => void,
  wm: WindowManagerContextValue,
  openWindow: (view: View, memorialId?: number, characterId?: number) => void,
  initialMemorialId?: number,
  initialCharacterId?: number,
) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [memorialData, setMemorialData] = useState<MemorialData | null>(null);
  const [characterData, setCharacterData] = useState<CharacterData | null>(null);
  const [animeName, setAnimeName] = useState('');
  const [comments, setComments] = useState<MemorialCommentData[]>([]);
  const [hasNextComment, setHasNextComment] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [userDataMap, setUserDataMap] = useState<Record<string, { name: string; profile: string }>>({});
  const [currentUserId, setCurrentUserId] = useState('');
  const [chiefMemorialIds, setChiefMemorialIds] = useState<string[]>([]);
  const [pullRequests, setPullRequests] = useState<MemorialPullRequestData[]>([]);
  const [selectedPR, setSelectedPR] = useState<MemorialPullRequestData | null>(null);
  const [conflictContent, setConflictContent] = useState('');
  const [editedConflict, setEditedConflict] = useState('');
  const [bowCount, setBowCount] = useState(0);
  const [totalBow, setTotalBow] = useState(0);
  const [canBow, setCanBow] = useState(false);
  const [remainClick, setRemainClick] = useState(0);
  const [mourners, setMourners] = useState<Array<{ name: string; bowCount: number }>>([]);
  const [applicationItems, setApplicationItems] = useState<Array<{
    applicationId: number;
    userId: string;
    characterId: number;
    content: string;
    state: string;
    likes: number;
    createdAt: string;
  }>>([]);
  const [historyItems, setHistoryItems] = useState<Array<{
    userId: string;
    userName?: string;
    content: string;
    createdAt: string;
    state: string;
    prId: number;
  }>>([]);
  const [selectedApp, setSelectedApp] = useState<{
    userId: string;
    characterId: number;
    content: string;
    state: string;
    likes: number;
  } | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [menuIdx, setMenuIdx] = useState<number | null>(null);
  const [memorialId, setMemorialId] = useState(initialMemorialId ?? 0);
  const [characterId, setCharacterId] = useState(initialCharacterId ?? 0);

  const [searchName, setSearchName] = useState('');
  const [searchAni, setSearchAni] = useState('');
  const [searchDeath, setSearchDeath] = useState<string>('모두');
  const [searchPage, setSearchPage] = useState(1);
  const [searchMaxPage, setSearchMaxPage] = useState(1);
  const [searchResults, setSearchResults] = useState<Array<{
    characterId: number;
    animeId: number;
    name: string;
    imageUrl: string;
    deathReason: string;
  }>>([]);
  const [searchMemorials, setSearchMemorials] = useState<Array<{ memorialId: number; characterId: number }>>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const setField = useCallback((key: string, val: string) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  }, []);

  const loadViewer = useCallback(async (memorialId: number, characterId: number) => {
    setLoading(true);
    setError('');
    try {
      const [memorial, character] = await Promise.all([
        fetchMemorial(memorialId),
        fetchCharacter(characterId),
      ]);
      setMemorialData(memorial);
      setCharacterData(character);

      if (character?.animeId) {
        try {
          const anime = await fetchAnime(character.animeId);
          setAnimeName(anime.name);
        } catch { /* ignore */ }
      }

      const commentData = await fetchMemorialComments({ memorialId });
      setComments(commentData.data);
      setHasNextComment(commentData.hasNext);

      const bowData = await countBowsByMemorialId(memorialId);
      setTotalBow(bowData.data);
    } catch {
      setError('추모관 정보를 가져오는 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUser = useCallback(async () => {
    try {
      const user = await fetchUser();
      setCurrentUserId(user.userId);
      return user.userId;
    } catch {
      return '';
    }
  }, []);

  const loadCommentUsers = useCallback(async (comments: MemorialCommentData[]) => {
    const userIds = new Set<string>();
    comments.forEach((c) => {
      if (!c.userId.startsWith('official-windeath44-')) userIds.add(c.userId);
      c.children?.forEach((ch) => {
        if (!ch.userId.startsWith('official-windeath44-')) userIds.add(ch.userId);
      });
    });
    if (userIds.size === 0) return;
    try {
      const users = await fetchUsersByIds(Array.from(userIds));
      const map: Record<string, { name: string; profile: string }> = {};
      users.forEach((u) => { map[u.userId] = { name: u.name, profile: u.profile }; });
      setUserDataMap(map);
    } catch { /* ignore */ }
  }, []);

  const goBack = useCallback(() => {
    setView('menu');
    setMemorialId(0);
    setCharacterId(0);
  }, [setView]);

  useEffect(() => {
    if (view === 'viewer' && memorialId && characterId) {
      loadViewer(memorialId, characterId);
    }
    if (view === 'menu') {
      loadUser();
    }
  }, [view, memorialId, characterId]);

  useEffect(() => {
    if (comments.length > 0) {
      loadCommentUsers(comments);
    }
  }, [comments]);

  useEffect(() => {
    if (view === 'chief') {
      (async () => {
        try {
          const res = await fetchMyChiefMemorials();
          setChiefMemorialIds(res.data ?? []);
        } catch { /* ignore */ }
      })();
    }
  }, [view]);

  useEffect(() => {
    if (view === 'applicationList') {
      (async () => {
        try {
          if (activeTab === 0) {
            const res = await fetchMemorialApplications();
            setApplicationItems(res.data?.values ?? []);
          } else {
            const res = await fetchMyMemorialApplications();
            setApplicationItems(res.data?.values ?? []);
          }
        } catch { /* ignore */ }
      })();
    }
  }, [view, activeTab]);

  useEffect(() => {
    if (view !== 'search') return;
    let aborted = false;
    const run = async () => {
      setSearchLoading(true);
      try {
        const deathParam = searchDeath === '모두' ? undefined : searchDeath;
        let animeIds: number[] | undefined;
        if (searchAni.trim()) {
          try {
            const animesRes = await fetchAnimesByName(searchAni.trim(), 50);
            const animeItems = animesRes?.data?.data ?? animesRes?.data ?? [];
            animeIds = Array.isArray(animeItems)
              ? animeItems.map((a: { animeId: number }) => a.animeId).filter((id: number | undefined): id is number => typeof id === 'number')
              : [];
            if (animeIds.length === 0) {
              setSearchResults([]);
              setSearchMemorials([]);
              setSearchMaxPage(1);
              setSearchLoading(false);
              return;
            }
          } catch {
            setSearchResults([]);
            setSearchMemorials([]);
            setSearchMaxPage(1);
            setSearchLoading(false);
            return;
          }
        }

        const charRes = await fetchIntegratedCharactersOffset({
          name: searchName.trim() || undefined,
          animeId: animeIds,
          deathReason: deathParam,
          page: searchPage - 1,
          size: 7,
          memorialState: 'MEMORIALIZING',
        });

        const values = charRes?.data?.values ?? [];
        const total = charRes?.data?.total ?? 0;
        if (!aborted) {
          setSearchResults(values);
          setSearchMaxPage(total ? Math.ceil(total / 7) : 1);
        }

        if (values.length > 0) {
          const characterIds = values.map((c) => c.characterId);
          try {
            const memRes = await fetchMemorialsByCharacters(characterIds);
            if (!aborted) {
              setSearchMemorials(memRes?.data?.values ?? []);
            }
          } catch {
            if (!aborted) setSearchMemorials([]);
          }
        } else {
          if (!aborted) setSearchMemorials([]);
        }
      } catch {
        if (!aborted) {
          setSearchResults([]);
          setSearchMemorials([]);
        }
      } finally {
        if (!aborted) setSearchLoading(false);
      }
    };
    run();
    return () => { aborted = true; };
  }, [view, searchName, searchAni, searchDeath, searchPage]);

  const handlers = useMemo<HandlerRegistry>(
    () => ({
      goViewer: () => setView('viewer' as View),
      goMenu: () => setView('menu' as View),
      goApply: () => setView('apply' as View),
      goPreview: () => setView('preview' as View),
      goCommit: () => setView('commit' as View),
      goHistory: () => setView('history' as View),
      goChief: () => setView('chief' as View),
      goPRManager: () => setView('prManager' as View),
      goPRDetail: () => setView('prDetail' as View),
      goPRPreview: () => setView('prPreview' as View),
      goConflictResolve: () => setView('conflictResolve' as View),
      goBow: () => setView('bow' as View),
      goApplicationList: () => setView('applicationList' as View),
      goApplicationViewer: () => setView('applicationViewer' as View),
      goApplicationEdit: () => setView('applicationEdit' as View),
      goBack: () => goBack(),
      goSearch: () => setView('search' as View),
    }),
    [setView, goBack],
  );

  const data = useMemo(() => {
    const token = getCookie('access_token');
    const v = view;

    const base: Record<string, unknown> = {
      ...fields,
      _setField: setField,
      _error: error,
    };

    if (v === 'menu') {
      const menuItems = [
        { name: '추모관 신청', selected: menuIdx === 0 },
        { name: '추모관 신청 목록', selected: menuIdx === 1 },
        { name: '추모관 보러가기', selected: menuIdx === 2 },
      ];
      const descriptions: Record<number, React.ReactNode> = {
        0: '최애의 사인(死因)에 존재하지 않는 추모관을 신청할 수 있습니다.',
        1: '다른 사용자들이 신청한 추모관을 확인할 수 있습니다.',
        2: '캐릭터를 검색하여 추모관을 둘러볼 수 있습니다.',
      };
      return {
        ...base,
        _version: '0.1.0',
        _menuItems: menuItems,
        _description: menuIdx != null ? descriptions[menuIdx] : '최애의 사인(死因)은 작품 내에서 사망한 애니메이션 캐릭터를 추모하는 공간입니다.',
        _onMenuSelect: (idx: number) => { setMenuIdx(idx); setError(''); },
        _submitLabel: '입장하기',
        _submitActive: menuIdx != null,
        _onSubmit: () => {
          if (menuIdx === 0) {
            if (!token) {
              showModal({
                text: '게스트는 추모관 신청이 불가합니다.',
                icon: '/assets/apps/black_stone.svg',
                showCancel: false,
              });
              return;
            }
            openWindow('apply');
          } else if (menuIdx === 1) {
            openWindow('applicationList');
          } else if (menuIdx === 2) {
            openWindow('search');
          }
        },
      };
    }

    if (v === 'search') {
      const deathReasons = ['모두', '자연사', '병사', '자살', '타살', '돌연사', '불명사'];
      return {
        ...base,
        _searchName: searchName,
        _searchAni: searchAni,
        _searchDeath: searchDeath,
        _searchDeathReasons: deathReasons,
        _searchPage: searchPage,
        _searchMaxPage: searchMaxPage,
        _searchResults: searchResults,
        _searchMemorials: searchMemorials,
        _searchLoading: searchLoading,
        _onSearchNameChange: (val: string) => setSearchName(val),
        _onSearchAniChange: (val: string) => setSearchAni(val),
        _onSearchDeathChange: (val: string) => { setSearchDeath(val); setSearchPage(1); },
        _onSearchPageChange: (page: number) => setSearchPage(page),
        _onViewMemorial: (charId: number) => {
          const related = searchMemorials.find((m) => m.characterId === charId);
          if (related) {
            openWindow('viewer', related.memorialId, charId);
          }
        },
      };
    }

    if (v === 'viewer') {
      return {
        ...base,
        name: characterData?.name ?? '',
        updatedAt: memorialData?.updatedAt ?? '',
        profileImage: characterData?.imageUrl ?? '',
        age: characterData?.age,
        date: characterData?.deathOfDay ?? '',
        deathReason: characterData?.deathReason ?? '',
        causeOfDeathDetails: characterData?.causeOfDeathDetails ?? '',
        anime: animeName,
        phrase: characterData?.saying ?? '',
        bowCount: memorialData?.bowCount,
        content: memorialData?.content ?? '',
        _showBow: true,
        _onBow: () => openWindow('bow', memorialId, characterId),
        _onEdit: () => {
          if (!token) {
            setError('게스트는 추모관 수정이 불가합니다.');
            return;
          }
          setFields({
            content: memorialData?.content ?? '',
          });
          openWindow('commit', memorialId, characterId);
        },
        _onHistory: () => {
          openWindow('history', memorialId, characterId);
          (async () => {
            try {
              const res = await fetchMemorialPullRequests(memorialId);
              const prs = res.data ?? [];
              const approved = prs.filter(
                (p: MemorialPullRequestData) => p.state === 'APPROVED' || p.state === 'STORED',
              );
              setHistoryItems(
                approved.map((p: MemorialPullRequestData) => ({
                  userId: p.userId,
                  content: p.memorialCommit?.content ?? '',
                  createdAt: p.updatedAt ?? p.memorialCommit?.createdAt ?? '',
                  state: p.state,
                  prId: p.memorialPullRequestId,
                })),
              );
            } catch { /* ignore */ }
          })();
        },
        _comments: comments.map((c) => ({
          ...c,
          userName: userDataMap[c.userId]?.name,
        })),
        _commentInput: commentInput,
        _hasNextComment: hasNextComment,
        _onCommentChange: (val: string) => setCommentInput(val),
        _onCommentSubmit: async () => {
          if (!commentInput.trim()) return;
          const submitted = commentInput;
          setCommentInput('');
          try {
            await writeComment({ memorialId: memorialId, content: submitted });
            const commentData = await fetchMemorialComments({ memorialId: memorialId });
            setComments(commentData.data);
            setHasNextComment(commentData.hasNext);
          } catch {
            setCommentInput(submitted);
            setError('댓글 작성 중 문제가 발생했습니다.');
          }
        },
        _onLoadMoreComments: async () => {
          if (comments.length === 0) return;
          try {
            const lastId = comments[comments.length - 1].commentId;
            const commentData = await fetchMemorialComments({
              memorialId: memorialId,
              cursorId: lastId,
            });
            setComments((prev) => [...prev, ...commentData.data]);
            setHasNextComment(commentData.hasNext);
          } catch { /* ignore */ }
        },
        _onCommentLike: async (idx: number) => {
          try {
            await toggleCommentLike({
              commentId: comments[idx].commentId,
              isLiked: comments[idx].isLiked,
            });
            setComments((prev) =>
              prev.map((c, i) =>
                i === idx
                  ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
                  : c,
              ),
            );
          } catch { /* ignore */ }
        },
      };
    }

    if (v === 'apply') {
      return {
        ...base,
        _userName: currentUserId || 'guest',
        _submitLabel: '추모관 신청하기',
        _submitActive: !!(fields.name && fields.content),
        _onSubmit: async () => {
          if (!fields.name || !fields.content) {
            setError('이름과 내용을 입력해주세요.');
            return;
          }
          setLoading(true);
          try {
            await applyMemorial({
              characterId: 0,
              content: fields.content,
            });
          } catch {
            setError('추모관 신청에 실패했습니다.');
          } finally {
            setLoading(false);
          }
        },
      };
    }

    if (v === 'commit') {
      return {
        ...base,
        _submitLabel: '이 내용으로 문서에 병합하기',
        _submitActive: !!fields.content,
        _onSubmit: async () => {
          if (!fields.content || !currentUserId) return;
          setLoading(true);
          try {
            const commitRes = await postMemorialCommit({
              memorialId: memorialId,
              content: fields.content,
              userId: currentUserId,
            });
            if (commitRes.data) {
              await postMemorialPullRequest({
                memorialCommitId: commitRes.data,
              });
            }
            setView('viewer' as View);
          } catch {
            setError('수정 요청에 실패했습니다.');
          } finally {
            setLoading(false);
          }
        },
      };
    }

    if (v === 'history') {
      return {
        ...base,
        _historyItems: historyItems,
        _onViewHistory: async (idx: number) => {
          const item = historyItems[idx];
          if (!item) return;
          setFields({ content: item.content });
          setView('prPreview' as View);
        },
      };
    }

    if (v === 'chief') {
      return {
        ...base,
        _prItems: chiefMemorialIds.map((id, idx) => ({
          prId: idx,
          userId: id,
          state: '',
          content: '',
          createdAt: '',
        })),
        _onViewPR: () => setView('prManager' as View),
        _onMerge: () => {},
        _onReject: () => {},
      };
    }

    if (v === 'prManager') {
      return {
        ...base,
        _prItems: pullRequests.map((pr) => ({
          prId: pr.memorialPullRequestId,
          userId: pr.userId,
          state: pr.state,
          content: pr.memorialCommit?.content ?? '',
          createdAt: pr.updatedAt ?? '',
        })),
        _onMerge: async (idx: number) => {
          const pr = pullRequests[idx];
          if (!pr) return;
          try {
            const diffRes = await getPullRequestDiff(pr.memorialPullRequestId);
            if (diffRes.data?.hasConflicts) {
              setConflictContent(diffRes.data.diffContent);
              setEditedConflict(diffRes.data.diffContent);
              setView('conflictResolve' as View);
            } else {
              await mergeMemorialPullRequest(pr.memorialPullRequestId);
              const res = await fetchMemorialPullRequests(memorialId);
              setPullRequests(res.data ?? []);
            }
          } catch {
            setError('병합에 실패했습니다.');
          }
        },
        _onReject: async (idx: number) => {
          const pr = pullRequests[idx];
          if (!pr) return;
          try {
            await rejectMemorialPullRequest(pr.memorialPullRequestId);
            const res = await fetchMemorialPullRequests(memorialId);
            setPullRequests(res.data ?? []);
          } catch {
            setError('거절에 실패했습니다.');
          }
        },
        _onViewPR: (idx: number) => {
          setSelectedPR(pullRequests[idx]);
          setFields({ content: pullRequests[idx].memorialCommit?.content ?? '' });
          setView('prDetail' as View);
        },
      };
    }

    if (v === 'prDetail' && selectedPR) {
      return {
        ...base,
        _prId: selectedPR.memorialPullRequestId,
        _prUserId: selectedPR.userId,
        _prContent: selectedPR.memorialCommit?.content ?? '',
        _prCreatedAt: selectedPR.updatedAt ?? '',
        _onPreviewPR: () => setView('prPreview' as View),
      };
    }

    if (v === 'prPreview') {
      return {
        ...base,
        content: fields.content ?? '',
        name: characterData?.name ?? '',
        profileImage: characterData?.imageUrl ?? '',
        age: characterData?.age,
        date: characterData?.deathOfDay ?? '',
        deathReason: characterData?.deathReason ?? '',
        causeOfDeathDetails: characterData?.causeOfDeathDetails ?? '',
        anime: animeName,
        phrase: characterData?.saying ?? '',
      };
    }

    if (v === 'conflictResolve') {
      return {
        ...base,
        _conflictContent: conflictContent,
        _editedConflict: editedConflict,
        _onConflictEdit: (val: string) => setEditedConflict(val),
        _onResolve: async () => {
          if (!selectedPR) return;
          try {
            await resolveMemorialPullRequest({
              memorialPullRequestId: selectedPR.memorialPullRequestId,
              resolved: editedConflict,
            });
            goBack();
          } catch {
            setError('충돌 해결에 실패했습니다.');
          }
        },
      };
    }

    if (v === 'bow') {
      return {
        ...base,
        _bowCount: bowCount,
        _totalBow: totalBow,
        _canBow: canBow,
        _remainClick: remainClick,
        _mourners: mourners,
        _onBowClick: async () => {
          if (!canBow) return;
          try {
            await memorialBow(memorialId);
            setBowCount((prev) => prev + 1);
            setTotalBow((prev) => prev + 1);
            setCanBow(false);
          } catch {
            setError('절 하기에 실패했습니다.');
          }
        },
      };
    }

    if (v === 'applicationList') {
      return {
        ...base,
        _tabs: ['전체 신청', '내 신청'],
        _activeTab: activeTab,
        _onTab: (idx: number) => setActiveTab(idx),
        _applicationItems: applicationItems,
        _onViewApplication: (idx: number) => {
          const app = applicationItems[idx];
          if (!app) return;
          setSelectedApp({
            userId: app.userId,
            characterId: app.characterId,
            content: app.content,
            state: app.state,
            likes: app.likes,
          });
          setView('applicationViewer' as View);
        },
        _onApprove: async (idx: number) => {
          const app = applicationItems[idx];
          if (!app) return;
          try {
            await approveMemorialApplication(app.applicationId);
            setApplicationItems((prev) =>
              prev.map((a, i) => (i === idx ? { ...a, state: 'APPROVED' } : a)),
            );
          } catch {
            setError('승인에 실패했습니다.');
          }
        },
        _onRejectApplication: async (idx: number) => {
          const app = applicationItems[idx];
          if (!app) return;
          try {
            await rejectMemorialApplication(app.applicationId, '부적합');
            setApplicationItems((prev) =>
              prev.map((a, i) => (i === idx ? { ...a, state: 'REJECTED' } : a)),
            );
          } catch {
            setError('거절에 실패했습니다.');
          }
        },
      };
    }

    if (v === 'applicationViewer' && selectedApp) {
      return {
        ...base,
        _appUserId: selectedApp.userId,
        _appCharacterId: selectedApp.characterId,
        _appContent: selectedApp.content,
        _appState: selectedApp.state,
        _appLikes: selectedApp.likes,
      };
    }

    if (v === 'applicationEdit') {
      return {
        ...base,
        _submitLabel: '수정하기',
        _submitActive: !!fields.content,
        _onSubmit: async () => {
          if (!fields.content) return;
          setLoading(true);
          try {
            await updateMemorialApplication({
              memorialApplicationId: 0,
              content: fields.content,
            });
            goBack();
          } catch {
            setError('수정에 실패했습니다.');
          } finally {
            setLoading(false);
          }
        },
      };
    }

    return base;
  }, [
    view, memorialId, characterId, fields, error, setField, characterData, animeName, memorialData,
    comments, hasNextComment, commentInput, userDataMap, currentUserId, menuIdx,
    chiefMemorialIds, pullRequests, selectedPR, conflictContent, editedConflict,
    bowCount, totalBow, canBow, remainClick, mourners, applicationItems, historyItems,
    selectedApp, activeTab, loading, openWindow, setView, goBack,
    searchName, searchAni, searchDeath, searchPage, searchMaxPage, searchResults, searchMemorials, searchLoading,
  ]);

  return { handlers, data };
}