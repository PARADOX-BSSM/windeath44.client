/** 서버 ErrorCode와 같은 status·message로 응답하게 하는 예외 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const notFound = (message: string) => new ApiError(404, message);
export const unauthorized = () => new ApiError(401, 'Authentication Failed');
export const forbidden = (message = 'Permission denied') => new ApiError(403, message);
export const badRequest = (message: string) => new ApiError(400, message);
