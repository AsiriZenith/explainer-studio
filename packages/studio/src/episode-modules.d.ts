// Files staged into <episode>/build/ and reached through the webpack alias @episode (remotion.config.ts).
declare module '@episode/scenarios.json' {
  const value: unknown;
  export default value;
}

// Remotion inlines process.env.REMOTION_* at bundle time (no @types/node needed).
declare const process: { env: Record<string, string | undefined> };
declare const require: (id: string) => unknown;

declare module '@episode/scenes.json' {
  const value: unknown;
  export default value;
}
