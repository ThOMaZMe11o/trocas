import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { preferencesKey, backgrounds } from '@/constants/appearance';

// Home Screen web apps use the page background to tint the iPhone status bar.
const pageColors = `
  :root { color-scheme: light; background-color: ${backgrounds.light}; }
  :root[data-theme="dark"] { color-scheme: dark; background-color: ${backgrounds.dark}; }
  body, #root { background-color: inherit; }
  :root { --tab-inset: max(12px, env(safe-area-inset-bottom, 0px)); }
  #root { box-sizing: border-box; padding-top: env(safe-area-inset-top, 0px); }
  #trocas-editor-toolbar { margin-top: env(safe-area-inset-top, 0px); }
  #trocas-scroll-edge {
    height: calc(86px + var(--tab-inset));
    -webkit-mask-image: linear-gradient(transparent, #000b 44%, #000);
    mask-image: linear-gradient(transparent, #000b 44%, #000);
  }
  #trocas-tabs {
    bottom: var(--tab-inset);
    -webkit-backdrop-filter: saturate(175%) blur(22px);
    backdrop-filter: saturate(175%) blur(22px);
  }
  #trocas-tabs [role="tab"] { transition: background-color 160ms ease; }
  @media (prefers-reduced-motion: reduce) {
    #trocas-tabs [role="tab"] { transition: none; }
  }
  @media (prefers-reduced-transparency: reduce) {
    #trocas-tabs { background-color: #fff; }
    :root[data-theme="dark"] #trocas-tabs { background-color: #28282c; }
  }
`;

// Match the saved preference on the first paint, even if it overrides iOS.
const initialTheme = `
  (() => {
    let theme;
    try {
      theme = JSON.parse(localStorage.getItem('${preferencesKey}'))?.theme;
    } catch {
      // Storage may be unavailable. Follow the system in that case.
    }
    const dark = theme === 'dark' ||
      (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '${backgrounds.dark}' : '${backgrounds.light}';
  })();
`;

// Safari can save one icon when the user adds the site to the Home Screen.
// Select it before the app loads and keep the choice current while Safari is open.
const selectTouchIcon = `
  (() => {
    const icon = document.querySelector('link[rel="apple-touch-icon"]');
    const light = icon.getAttribute('href');
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      icon.href = scheme.matches ? '/apple-touch-icon-dark.png' : light;
    };
    update();
    scheme.addEventListener('change', update);
  })();
`;

export default function Html({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();

  return (
    <html {...htmlAttributes} lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>Trocas</title>
        <meta name="description" content="Acompanhe seus plantões, trocas e folgas na escala 12×36." />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content={backgrounds.light} />
        <style>{pageColors}</style>
        <script>{initialTheme}</script>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Trocas" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <script>{selectTouchIcon}</script>
        <link rel="manifest" href="/manifest.json" />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
