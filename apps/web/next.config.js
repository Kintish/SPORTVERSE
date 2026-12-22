/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: process.env.GITHUB_PAGES ? "/SPORTVERSE" : "",
  assetPrefix: process.env.GITHUB_PAGES ? "/SPORTVERSE/" : "",
  images: { unoptimized: true },
  trailingSlash: true
};

module.exports = nextConfig;
