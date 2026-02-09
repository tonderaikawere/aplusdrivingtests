export type BadgeMeta = {
  level: number;
  title: string;
  icon: string;
};

export const BADGES: BadgeMeta[] = [
  { level: 1, title: 'Starter Driver Badge', icon: 'directions-car' },
  { level: 2, title: 'Road Ready Rookie Badge', icon: 'assistant-direction' },
  { level: 3, title: 'Smooth Steering Badge', icon: 'pan-tool' },
  { level: 4, title: 'Mirror Master Badge', icon: 'visibility' },
  { level: 5, title: 'Signal Savvy Badge', icon: 'turn-right' },
  { level: 6, title: 'Junction Judge Badge', icon: 'traffic' },
  { level: 7, title: 'Lane Legend Badge', icon: 'swap-calls' },
  { level: 8, title: 'Calm & Confident Badge', icon: 'self-improvement' },
  { level: 9, title: 'Traffic Tactician Badge', icon: 'tune' },
  { level: 10, title: 'Safety Champion Badge', icon: 'health-and-safety' },
  { level: 11, title: 'Highway Hero Badge', icon: 'add-road' },
  { level: 12, title: 'Night Drive Ninja Badge', icon: 'nightlight-round' },
  { level: 13, title: 'Hazard Hunter Badge', icon: 'warning-amber' },
  { level: 14, title: 'Precision Pro Badge', icon: 'gps-fixed' },
  { level: 15, title: 'Elite Driver Badge', icon: 'military-tech' },
  { level: 16, title: 'Grand Master Driver Badge', icon: 'workspace-premium' },
];

export const getBadgeTitle = (level: number): string | undefined => {
  return BADGES.find((b) => b.level === level)?.title;
};

export const getBadgeIcon = (level: number): string | undefined => {
  return BADGES.find((b) => b.level === level)?.icon;
};
