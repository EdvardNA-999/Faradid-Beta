/**
 * Resolves static media paths across Vite dev, production web builds
 * (including subpath deployments like GitHub Pages), and Capacitor Android APK.
 *
 * Remote HTTPS URLs and data URIs pass through untouched for future Phase 2 feeds.
 */
export function resolveAssetUrl(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  if (
    assetPath.startsWith('https://') ||
    assetPath.startsWith('http://') ||
    assetPath.startsWith('data:')
  ) {
    return assetPath;
  }

  const clean = assetPath.replace(/^\.?\//, '');
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}
