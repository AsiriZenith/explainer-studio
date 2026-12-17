// Look preset (TASK-024, TASK-031): `episode.yaml look: classic | crisp | vivid`. classic = the EP01 look (default, renders unchanged);
// crisp = darker/cleaner base (less haze), higher content contrast, solid key dots, bigger small text, neutral "miss"/"left" markers;
// vivid = crisp + clean colourful stage (no haze, no grain), a colour per part, filled boxes, brighter chapter hues (EP03).
// SceneRenderer provides the episode's look; components that differ read it with useLook().
import React, { createContext, useContext } from 'react';

export type Look = 'classic' | 'crisp' | 'vivid';
const LookContext = createContext<Look>('classic');
export const LookProvider: React.FC<{ look?: Look; children?: React.ReactNode }> = ({ look = 'classic', children }) => <LookContext.Provider value={look}>{children}</LookContext.Provider>;
export const useLook = (): Look => useContext(LookContext);
/** crisp behaviours (legibility, neutral markers) apply to vivid too: vivid = crisp + colour */
export const useCrisp = (): boolean => useContext(LookContext) !== 'classic';
export const useVivid = (): boolean => useContext(LookContext) === 'vivid';

/** the scene's chapter hue (set by SceneRenderer); vivid components tint their borders and fills with it */
const HueContext = createContext<string | undefined>(undefined);
export const SceneHueProvider: React.FC<{ hue?: string; children?: React.ReactNode }> = ({ hue, children }) => <HueContext.Provider value={hue}>{children}</HueContext.Provider>;
export const useSceneHue = (): string | undefined => useContext(HueContext);
