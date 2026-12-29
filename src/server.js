import {
  createRequestHandler
} from '@tanstack/react-start';

export const fetch = createRequestHandler({
  createRouter: () => import('./router'),
});