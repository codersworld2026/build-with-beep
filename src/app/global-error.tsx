'use client';

/** The last resort, for when even the page around the pages breaks. It can't use the site's own styles or fonts. */
export default function GlobalError() {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeContent: 'center', gap: 20, padding: 20, textAlign: 'center', background: '#4cb9f5', color: '#22114a', font: '600 1.2rem system-ui, sans-serif' }}>
        <title>Oops! | Build with Beep</title>
        <h1 style={{ margin: 0 }}>Oops, my fault!</h1>
        <p style={{ margin: 0 }}>Something went wrong. Your stickers are safe.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ font: 'inherit', color: 'inherit', padding: '14px 28px', border: '4px solid #22114a', borderRadius: 20, background: '#ffcb2e', cursor: 'pointer' }}>
          Try again
        </button>
      </body>
    </html>
  );
}
