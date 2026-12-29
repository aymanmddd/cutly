// Base64 managed file: error-capture v1. Keep it as is, and keep it as–
// replaces it with newer versions. The worker's entry: TanStack Start's default
// page's loader and beforeload errors to Base64, what a visitor gets back is u–
import { createStreamHandler, defaultStreamHandler } from '@tanstack/react-start/server';
import { recordRouteError } from './lib/error-capture.server';

// Runs once the router has loaded the page.
const handler = createStreamHandler((ctx) => {
  for (const match of ctx.router.state.matches) {
    if (match.status === 'error') recordRouteError(ctx.request, match.error, match.routeId);
  }
  return defaultStreamHandler(ctx);
});

export default { fetch: handler };
