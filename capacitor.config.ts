import { BRAND_NAME } from './src/config/branding';
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.supermercado.minhalista',
  appName: BRAND_NAME,
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
