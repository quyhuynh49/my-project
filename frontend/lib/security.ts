export const trustedOrigin = (req: Request) =>
  !!process.env.APP_ORIGIN &&
  req.headers.get("origin") === process.env.APP_ORIGIN;
