import { animeRoutes } from './routes/anime';
import { applicationRoutes } from './routes/applications';
import { authRoutes } from './routes/auth';
import { commentRoutes } from './routes/comments';
import { memorialRoutes } from './routes/memorials';
import { notificationRoutes } from './routes/notifications';
import { pullRequestRoutes } from './routes/pullRequests';
import { userRoutes } from './routes/users';
import { createRequestHandler } from './http';

/** 위에서부터 첫 번째로 맞는 라우트를 쓴다. 고정 경로가 `:param` 경로보다 앞에 와야 한다. */
export const handleLocalRequest = createRequestHandler([
  ...authRoutes,
  ...userRoutes,
  ...animeRoutes,
  ...applicationRoutes,
  ...commentRoutes,
  ...pullRequestRoutes,
  ...memorialRoutes,
  ...notificationRoutes,
]);
