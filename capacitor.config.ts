import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.supermercado.minhalista',
  appName: 'Minha Lista de Compras',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
