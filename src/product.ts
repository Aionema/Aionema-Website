export type Language = 'zh-CN' | 'en';
export const repo = 'https://github.com/Aionema/Aionema';
// Until public beta, point every download action to the GitHub release list.
export const releases = `${repo}/releases`;

export const docsHome = (lang: Language) =>
  `https://docs.aionema.chat/${lang === 'en' ? 'en/' : ''}`;
type ChatGuide = 'chat' | 'deploy' | 'plugins' | 'platforms' | 'ethos' | 'memory';
export const guide = (topic: ChatGuide, lang: Language) =>
  `${docsHome(lang)}${topic}/`;
