import { recordRouteError } from './lib/error-capture.server';
import { createStreamHandler, defaultStreamHandler } from '@tanstack/react-start';

// Runs once the router has loaded the page.
const handler = createStreamHandler((ctx) => {
  for (const match of ctx.router.state.matches) {
    if (match.status === 'error') recordRouteError(ctx.request, match.error, match.routeId);
  }
  return defaultStreamHandler(ctx);
});

export default { fetch: handler };