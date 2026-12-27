import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { preferencesKey, backgrounds } from '@/constants/appearance';
import { tabs } from '@/constants/tabs';

// A Liquid Glass tab bar in the style of iOS 26: a floating, frosted pill with a specular rim,
// a lens that slides to the active tab, and a soft blur where content scrolls under it.
const tabCount = tabs.length;
const liquidGlassTabs = `
  #trocas-scroll-edge {
    height: calc(64px + var(--tab-inset));
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    -webkit-mask-image: linear-gradient(transparent, #000 70%);
    mask-image: linear-gradient(transparent, #000 70%);
  }
  #trocas-tabs {
    bottom: var(--tab-inset);
    isolation: isolate;
    -webkit-backdrop-filter: blur(14px) saturate(190%) brightness(1.06);
    backdrop-filter: blur(14px) saturate(190%) brightness(1.06);
    box-shadow:
      inset 0 1px 0.5px rgba(255,255,255,0.95),
      inset 0 -1px 1px rgba(255,255,255,0.45),
      inset 0 0 0 0.5px rgba(255,255,255,0.6),
      0 0 0 0.5px rgba(0,0,0,0.06),
      0 10px 30px rgba(0,0,0,0.14),
      0 2px 6px rgba(0,0,0,0.06);
  }
  /* Specular sheen across the top half of the glass. */
  #trocas-tabs::before {
    content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1;
    background: linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.06) 48%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.12));
  }
  #trocas-tab-lens {
    width: calc((100% - 10px) / ${tabCount});
    background: rgba(120,120,128,0.13);
    box-shadow: inset 0 1px 0.5px rgba(255,255,255,0.7), inset 0 -0.5px 0.5px rgba(0,0,0,0.04);
    transition: transform 460ms cubic-bezier(0.32, 1.32, 0.5, 1), scale 220ms ease;
  }
  #trocas-tabs:has([role="tab"]:active) #trocas-tab-lens { scale: 1.06; }
  #trocas-tabs [role="tab"] { -webkit-tap-highlight-color: transparent; outline-offset: -3px; }
  #trocas-tabs [role="tab"] svg { transition: transform 200ms cubic-bezier(0.3, 1.4, 0.5, 1); }
  #trocas-tabs [role="tab"]:active svg { transform: scale(0.86); }

  :root[data-theme="dark"] #trocas-tabs {
    -webkit-backdrop-filter: blur(14px) saturate(170%) brightness(0.92);
    backdrop-filter: blur(14px) saturate(170%) brightness(0.92);
    box-shadow:
      inset 0 1px 0.5px rgba(255,255,255,0.24),
      inset 0 -1px 1px rgba(255,255,255,0.08),
      inset 0 0 0 0.5px rgba(255,255,255,0.14),
      0 10px 30px rgba(0,0,0,0.45),
      0 2px 6px rgba(0,0,0,0.3);
  }
  :root[data-theme="dark"] #trocas-tabs::before {
    background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02) 48%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.04));
  }
  :root[data-theme="dark"] #trocas-tab-lens {
    background: rgba(255,255,255,0.12);
    box-shadow: inset 0 1px 0.5px rgba(255,255,255,0.22);
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    #trocas-tabs { background-color: rgba(250,250,252,0.94) !important; }
    :root[data-theme="dark"] #trocas-tabs { background-color: rgba(36,36,40,0.94) !important; }
  }
  @media (prefers-reduced-transparency: reduce) {
    #trocas-scroll-edge { display: none; }
    #trocas-tabs { background-color: #FFFFFF !important; -webkit-backdrop-filter: none; backdrop-filter: none; }
    :root[data-theme="dark"] #trocas-tabs { background-color: #2C2C2E !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    #trocas-tab-lens, #trocas-tabs [role="tab"] svg { transition: none; }
  }
`;

// Home Screen web apps use the page background to tint the iPhone status bar.
const pageColors = `
  :root { color-scheme: light; background-color: ${backgrounds.light}; }
  :root[data-theme="dark"] { color-scheme: dark; background-color: ${backgrounds.dark}; }
  body, #root { background-color: inherit; }
  :root { --tab-inset: max(12px, env(safe-area-inset-bottom, 0px)); }
  #root { box-sizing: border-box; padding-top: env(safe-area-inset-top, 0px); }
  #trocas-editor-toolbar { margin-top: env(safe-area-inset-top, 0px); }
${liquidGlassTabs}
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
