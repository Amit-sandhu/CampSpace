// Small helpers used by the route files in server/routes/.

// Which user is calling? The React app sends the signed-in email in this header.
// NOTE: anyone can fake this header, so it is NOT real security (fine for a local project).
export function userEmail(req) {
  const email = String(req.get('x-campspace-user') || 'guest')
    .trim()
    .toLowerCase();
  return email.slice(0, 150) || 'guest';
}

// Turn any value into trimmed text, or use the fallback when it is empty.
//   cleanText('  hi ', 'x') -> 'hi'      cleanText('', 'x') -> 'x'
export function cleanText(value, fallback = '') {
  const text = typeof value === 'string' ? value.trim() : '';
  return text || fallback;
}

// Wrap an async route so that a failed database query becomes a normal error
// response instead of crashing the server. Use:  router.get('/', handle(async (req,
// res) => { ... }))
export const handle = (routeFunction) => (req, res, next) =>
  routeFunction(req, res).catch(next);
