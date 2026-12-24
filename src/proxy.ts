import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['en', 'pt'],
  defaultLocale: 'en',
  // hreflang comes from <head> and the sitemap (always https://godinhojoao.com). next-intl's `Link` header
  // would build it from the request host instead (localhost, *.vercel.app previews, a forged Host…).
  alternateLinks: false
});

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(pt|en)/:path*']
};
