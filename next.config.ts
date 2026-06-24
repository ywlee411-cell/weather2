import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Remotion renderer & bundler contain native binaries (esbuild, compositor).
  // Exclude them from the Next.js/Turbopack bundle so they are resolved at runtime.
  serverExternalPackages: [
    '@remotion/renderer',
    '@remotion/bundler',
    '@remotion/compositor-win32-x64-msvc',
    '@remotion/compositor-darwin-x64',
    '@remotion/compositor-darwin-arm64',
    '@remotion/compositor-linux-x64-gnu',
    '@remotion/compositor-linux-x64-musl',
    '@remotion/compositor-linux-arm64-gnu',
    '@remotion/compositor-linux-arm64-musl',
    'esbuild',
  ],
};

export default nextConfig;
