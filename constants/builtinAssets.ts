const builtinAssets: Record<string, any> = {
  'highwaycode.jpg': require('../assets/highwaycode.jpg'),
  'adaptive-icon.png': require('../assets/images/adaptive-icon.png'),
  'empty-tests.png': require('../assets/images/empty-tests.png'),
  'icon.png': require('../assets/images/icon.png'),
  'logo.png': require('../assets/images/logo.png'),
  'onboarding1.png': require('../assets/images/onboarding1.png'),
  'onboarding2.png': require('../assets/images/onboarding2.png'),
  'onboarding3.png': require('../assets/images/onboarding3.png'),
  'splash.png': require('../assets/images/splash.png'),
};

export const BUILTIN_ASSET_PREFIX = 'asset://builtin/';

export const builtinAssetNames = Object.keys(builtinAssets);

export const toBuiltinAssetUrl = (name: string) => `${BUILTIN_ASSET_PREFIX}${name}`;

export const resolveBuiltinAsset = (url: string): any | null => {
  if (!url || typeof url !== 'string') return null;
  if (!url.startsWith(BUILTIN_ASSET_PREFIX)) return null;
  const name = url.slice(BUILTIN_ASSET_PREFIX.length);
  return (builtinAssets as any)[name] || null;
};

export default builtinAssets;
