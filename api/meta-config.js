module.exports = function config(request,response) {
  const country = String(request.headers['x-vercel-ip-country'] || '').toUpperCase();
  const live = process.env.VERCEL_ENV === 'production' && request.headers.host === 'getpawwer.app';
  const id = process.env.META_PIXEL_ID;
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({
    locale: /^[A-Z]{2}$/.test(country) && !['XX','ZZ'].includes(country) ? (country==='MX'?'es':'en') : null,
    preview: !live,
    pixelId: live && id==='1915346279872727' ? id : null
  }));
};
