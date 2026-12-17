import type { AxiosAdapter, AxiosRequestConfig } from 'axios';

/**
 * 로컬 모드에서는 axios의 네트워크 계층만 로컬 백엔드로 바꿔 끼운다.
 * 인터셉터·헤더·에러 형태가 실제 서버와 같으므로 API 함수와 앱 코드는 모드를 몰라도 된다.
 *
 * import.meta.env를 이 자리에서 직접 비교해야 remote 빌드에서 로컬 백엔드 청크가 제거된다.
 */
const localAdapter: AxiosAdapter = async (config) => {
  const { handleLocalRequest } = await import('../mock');
  return handleLocalRequest(config);
};

export const transport: Pick<AxiosRequestConfig, 'adapter'> =
  import.meta.env.VITE_API_MODE === 'remote' ? {} : { adapter: localAdapter };
