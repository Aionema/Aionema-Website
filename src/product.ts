export type Language = 'zh-CN' | 'en';
export const repo = 'https://github.com/Aionema/Aionema';
// Until public beta, point every download action to the GitHub release list.
export const releases = `${repo}/releases`;
export const guide = (topic: string, lang: Language) =>
  `${repo}/blob/main/docs/guides/${topic}.${lang}.md`;
