export const LOCAL_DB_KEY = 'windeath44:local-db';

/** 로컬 백엔드의 계정·추모관 데이터를 모두 지운다. 다음 요청에서 견본 데이터로 다시 만들어진다. */
export function clearLocalData(): void {
  localStorage.removeItem(LOCAL_DB_KEY);
}
