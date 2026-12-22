import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.joyhalder.personalaiagent',
  appName: 'Personal AI Agent',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    errorPath: 'webview-error.html',
  },
  android: {
    loggingBehavior: 'production',
  },
};

export default config;
