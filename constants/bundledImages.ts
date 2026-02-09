import testImages from '@/constants/testImages';

const bundledImages: Record<string, any> = {
  'adaptive-icon.png': require('../assets/images/adaptive-icon.png'),
  'empty-tests.png': require('../assets/images/empty-tests.png'),
  'favicon.png': require('../assets/images/favicon.png'),
  'icon.png': require('../assets/images/icon.png'),
  'logo.png': require('../assets/images/logo.png'),
  'onboarding1.png': require('../assets/images/onboarding1.png'),
  'onboarding2.png': require('../assets/images/onboarding2.png'),
  'onboarding3.png': require('../assets/images/onboarding3.png'),
  'splash.png': require('../assets/images/splash.png'),
  ...Object.fromEntries(Object.entries(testImages).map(([name, src]) => [`tests/${name}`, src])),
};

export const toBundledImageUrl = (path: string) => `asset://images/${path}`;

export const resolveBundledImage = (urlOrPath: string) => {
  const path = urlOrPath.startsWith('asset://images/') ? urlOrPath.replace('asset://images/', '') : urlOrPath;
  return (bundledImages as any)[path] || null;
};

export const bundledImagePaths = Object.keys(bundledImages).sort((a, b) => a.localeCompare(b));

export default bundledImages;
