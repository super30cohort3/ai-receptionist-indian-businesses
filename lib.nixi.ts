// Shared pieces between the receptionist demo and the floating Nixi widget.
export type DemoLang = "English" | "Hindi" | "Hinglish";

export const NIXI_DEMO_EVENT = "nivara:start-demo";

export type NixiDemoEventDetail = { lang: DemoLang; start: boolean };

// Holds a demo start request until the demo component is mounted and listening.
export const pendingDemo: { lang: DemoLang | null } = { lang: null };
