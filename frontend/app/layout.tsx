import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/source-sans-3';
import '@fontsource/space-mono/400.css';
import 'animate.css/source/fading_entrances/fadeInUp.css';
import '../src/styles/index.css';
import '../src/marketing/styles/marketing.css';
import '../src/marketing/styles/motion.css';
import '../src/styles/login.css';
import { PWARegister } from '../src/components/PWARegister';

export const metadata: Metadata = {
  title: 'Siddhi — IEP Tracking Platform',
  applicationName: 'Siddhi',
  description: 'Individualized Education Program tracking for schools and guardians.',
  manifest: '/manifest.webmanifest',
  icons: { icon: [{ url: '/icons/reussir-32.png', sizes: '32x32', type: 'image/png' }, { url: '/icons/reussir-48.png', sizes: '48x48', type: 'image/png' }], apple: '/icons/reussir-180.png' },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Siddhi' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#faf8f7',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
