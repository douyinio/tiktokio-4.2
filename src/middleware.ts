// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

const supportedLocales = [
  'en', 'it', 'vi', 'ar', 'fr', 'de', 'es', 'hi', 'id', 'ru', 'pt', 'ko', 'tl', 'nl', 'ms', 'tr'
] as const;

const defaultLocale = 'en';

function getLocaleFromCountry(countryCode: string | null): string | null {
  if (!countryCode) return null;
  const code = countryCode.toUpperCase();

  if (code === 'ID') return 'id';
  if (code === 'VN') return 'vi';
  if (code === 'IN') return 'hi';
  if (code === 'PH') return 'tl';
  if (code === 'MY') return 'ms';

  if (['SA','AE','EG','MA','DZ','IQ','JO','KW','LB','OM','QA','SY','YE','BH','TN','LY'].includes(code)) return 'ar';
  if (['ES','MX','AR','CO','CL','PE','VE','EC','GT','CU','BO','DO','HN','PY','SV','NI','CR','PA','UY'].includes(code)) return 'es';
  if (['FR','BE','CH','CA','LU','MC','CI','CM','CD','MG','SN','ML'].includes(code)) return 'fr';
  if (['PT','BR','AO','MZ'].includes(code)) return 'pt';
  if (['DE','AT','LI'].includes(code)) return 'de';
  if (['IT','SM','VA'].includes(code)) return 'it';
  if (code === 'KR') return 'ko';
  if (['NL','SR'].includes(code)) return 'nl';
  if (['RU','BY','KZ','KG'].includes(code)) return 'ru';
  if (['TR','CY'].includes(code)) return 'tr';

  return null;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  // Skip static/API routes
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/_') ||
    pathname.match(/\.(js|css|png|jpg|jpeg|webp|svg|ico|json|xml|txt|avif|woff|woff2|ttf|eot)$/) ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname.includes('/rss.xml') ||
    // English-only pages have no /de/, /fr/... copy, so never language-redirect them
    /^\/(douyin-video-downloader|tiktok-mp3-downloader|tiktokio-apk-app)\/$/.test(pathname)
  ) {
    return next();
  }

  // 301: one canonical URL per page. Paths without a trailing slash go to the slash version
  // (trailingSlash: 'always'), so /tiktok-downloader and /tiktok-downloader/ stop being indexed separately.
  const lastSegment = pathname.split('/').pop() || '';
  if (
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    !pathname.endsWith('/') &&
    !lastSegment.includes('.') &&
    !/^(\/[a-z]{2})?\/404$/.test(pathname) // /404 is redirected the other way in astro.config.mjs
  ) {
    return context.redirect(`${pathname}/${url.search}`, 301);
  }

  const pathSegments = pathname.split('/').filter(Boolean);
  const firstSegment = pathSegments[0] || '';
  const nonDefaultLocales = supportedLocales.filter(l => l !== defaultLocale);
  const hasLocalePrefix = nonDefaultLocales.includes(firstSegment);

  if (!hasLocalePrefix && (pathname === '/' || !nonDefaultLocales.some(l => pathname.startsWith(`/${l}/`)))) {
    let detectedLocale = defaultLocale;
    let shouldRedirect = false;

    // Cookie first
    const localeCookie = context.cookies.get('user-locale')?.value;
    if (localeCookie && supportedLocales.includes(localeCookie as any)) {
      detectedLocale = localeCookie;
      if (detectedLocale !== defaultLocale) shouldRedirect = true;
    } else {
      // Country header
      const countryHeader = context.request.headers.get('x-vercel-ip-country') ||
                           context.request.headers.get('cf-ipcountry') ||
                           context.request.headers.get('x-country-code');
      const countryLocale = getLocaleFromCountry(countryHeader);
      if (countryLocale && countryLocale !== defaultLocale) {
        detectedLocale = countryLocale;
        shouldRedirect = true;
      } else {
        // Accept-Language
        const acceptLanguage = context.request.headers.get('accept-language');
        if (acceptLanguage) {
          const languages = acceptLanguage.split(',').map(part => {
            const [locale, q = 'q=1'] = part.trim().split(';');
            const quality = parseFloat(q.replace('q=', '') || '1');
            return { locale: locale.split('-')[0].toLowerCase(), quality };
          }).sort((a, b) => b.quality - a.quality);

          for (const { locale } of languages) {
            if (supportedLocales.includes(locale as any) && locale !== defaultLocale) {
              detectedLocale = locale;
              shouldRedirect = true;
              break;
            }
          }
        }
      }
    }

    if (shouldRedirect && detectedLocale !== defaultLocale) {
      // PREVENT DOUBLE PREFIX
      let cleanPath = pathname.replace(/^\/(it|vi|ar|fr|de|es|hi|id|ru|pt|ko|tl|nl|ms|tr)\//, '/');
      const newPath = `/${detectedLocale}${cleanPath === '/' ? '' : cleanPath}${url.search}`;
      return context.redirect(newPath, 302);
    }
  }

  const response = await next();

  // Edge-cache HTML for locale-prefixed pages (/fr/, /de/, ...). They never depend on the visitor's
  // country/cookie, so it is safe for the CDN to serve them without running the function (TTFB).
  // Non-prefixed (English) URLs are NOT cached because the geo/language redirect above depends on the request.
  if (
    hasLocalePrefix &&
    context.request.method === 'GET' &&
    response.status === 200 &&
    (response.headers.get('content-type') || '').includes('text/html') &&
    !response.headers.has('set-cookie')
  ) {
    response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  }

  return response;
});