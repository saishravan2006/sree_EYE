// GitHub Pages supplies the repository prefix. Other static hosts default to the domain root.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')
if (basePath && !/^\/[a-zA-Z0-9._-]+$/.test(basePath)) {
  throw new Error('Expected a repository path such as /sree-undereye')
}
export default {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { cpus: 2 },
}
