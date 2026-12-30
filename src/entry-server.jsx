import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Shell } from './App.jsx';
import { SiteProvider } from './i18n/index.jsx';
import { Home } from './pages/Home.jsx';
import { CaseStudy } from './pages/CaseStudy.jsx';
import { NotFound } from './pages/NotFound.jsx';
import * as content from './content/en.js';

const PAGES = {
  home: () => <Home />,
  plater: () => <CaseStudy slug="plater" />,
  vault: () => <CaseStudy slug="vault" />,
  aura: () => <CaseStudy slug="aura" />,
  nike: () => <CaseStudy slug="nike" />,
  amazon: () => <CaseStudy slug="amazon" />,
  triptryst: () => <CaseStudy slug="triptryst" />,
  luscious: () => <CaseStudy slug="luscious" />,
  404: () => <NotFound />,
};

export function render(page) {
  return renderToString(
    <StrictMode>
      <SiteProvider content={content}>
        <Shell>{PAGES[page]()}</Shell>
      </SiteProvider>
    </StrictMode>
  );
}
