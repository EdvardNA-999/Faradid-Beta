import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.faradid.encyclopedia',
  appName: 'فرادید',
  webDir: 'dist',
  backgroundColor: '#F8F5ED',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#F8F5ED',
    allowMixedContent: false,
  },
};

export default config;
