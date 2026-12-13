const basePath = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
if (basePath && !/^\/[a-z][a-z0-9-]+$/.test(basePath))
  throw Error("Invalid portfolio base path");
export default {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_PORTFOLIO_BASE: basePath },
  images: { unoptimized: true },
  poweredByHeader: false,
  devIndicators: false,
  productionBrowserSourceMaps: false,
};
