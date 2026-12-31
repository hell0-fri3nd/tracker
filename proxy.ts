import { ROUTES } from '@/lib/routes';
import { auth } from '@/lib/session';

export default auth.middleware({
  loginUrl: ROUTES.signIn,
  publicRoutes: [ROUTES.signIn, ROUTES.terms, ROUTES.privacy],
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png).*)'],
};
