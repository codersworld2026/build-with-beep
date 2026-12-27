import type { MetadataRoute } from 'next';

/** Lets families add the site to a phone or tablet's home screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Build with Beep',
    short_name: 'Beep',
    description: 'Build your own game by telling a robot what to make.',
    start_url: '/play',
    display: 'standalone',
    background_color: '#4cb9f5',
    theme_color: '#4cb9f5',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
