import type { CapacitorConfig } from '@capacitor/cli';

const appWebUrl = process.env.NEXT_PUBLIC_CAPACITOR_APP_URL || 'https://www.scoolgui.com';

const config: CapacitorConfig = {
  appId: 'com.scoolgui.app',
  appName: 'ScoolGui',
  webDir: 'public',
  bundledWebRuntime: false,
  server: {
    url: appWebUrl,
    cleartext: false,
    androidScheme: 'https',
    allowNavigation: ['*'],
  },
};

export default config;
