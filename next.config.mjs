// Set this only when deploying under a subpath; Vercel uses the domain root.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')
if (basePath && !/^\/[a-zA-Z0-9._-]+$/.test(basePath)) {
  throw new Error('Expected a repository path such as /sree-undereye')
}
export default {
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { cpus: 2 },
}
