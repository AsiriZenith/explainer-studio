// Look preset (TASK-024): `episode.yaml look: classic | crisp`. classic = the EP01 look (default, renders unchanged);
// crisp = darker/cleaner base (less haze), higher content contrast, solid key dots, bigger small text, neutral "miss"/"left" markers.
// SceneRenderer provides the episode's look; components that differ read it with useLook().
import React, { createContext, useContext } from 'react';

export type Look = 'classic' | 'crisp';
const LookContext = createContext<Look>('classic');
export const LookProvider: React.FC<{ look?: Look; children?: React.ReactNode }> = ({ look = 'classic', children }) => <LookContext.Provider value={look}>{children}</LookContext.Provider>;
export const useLook = (): Look => useContext(LookContext);
export const useCrisp = (): boolean => useContext(LookContext) === 'crisp';
