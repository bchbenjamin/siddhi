import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Siddhi — IEP Tracking Platform',
    short_name: 'Siddhi',
    description: 'Individualized Education Program tracking for schools and guardians.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui', 'browser'],
    orientation: 'any',
    background_color: '#faf8f7',
    theme_color: '#faf8f7',
    categories: ['education', 'productivity'],
    icons: [
      { src: '/icons/reussir-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/reussir-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
