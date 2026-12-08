import { createContext, useContext } from 'react';
import { ui } from './ui.js';

// The page's content and its interface strings, provided once at the root.
const SiteContext = createContext({ content: {}, t: ui });

export function SiteProvider({ content, children }) {
  return <SiteContext.Provider value={{ content, t: ui }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
