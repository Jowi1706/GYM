import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gymhipertrofia.app',
  appName: 'Gym Hipertrofia',
  webDir: 'www',
  plugins: {
  FirebaseAuthentication: {
    skipNativeAuth: false,
    providers: ['google.com']
  },
  LocalNotifications: {
    smallIcon: 'ic_stat_notify',
    iconColor: '#6d4aff'
  }
}
};

export default config;
