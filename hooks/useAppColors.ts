import { useColorScheme } from 'react-native';
import { getAppColors } from '@/constants/theme';

export const useAppColors = () => {
  const scheme = useColorScheme();
  return getAppColors(scheme);
};
