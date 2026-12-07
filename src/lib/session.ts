/**
 * Client helper to clear the httpOnly session cookie via the Route Handler.
 * The JWT is never stored in client-side storage and never read from JS.
 */
export async function destroySession(): Promise<boolean> {
  const response = await fetch('/api/auth/session', {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  return response.ok;
}
