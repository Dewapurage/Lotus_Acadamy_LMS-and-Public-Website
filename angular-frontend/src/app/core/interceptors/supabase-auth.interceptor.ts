import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';

/**
 * SupabaseAuthInterceptor
 * Injects the Supabase JWT access token as 'Authorization: Bearer <token>'
 * for all outgoing requests sent to the backend REST API.
 */
export const supabaseAuthInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  let localToken: string | null = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localToken = localStorage.getItem('lotus_token');
    }
  } catch (_) {}

  if (localToken) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${localToken}`
      }
    });
    return next(authReq);
  }

  return next(req);
};
