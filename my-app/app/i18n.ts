import type { Page } from "./holes";

// Every language on the site. These are used in the address (/fr/about) and in
// <html lang>, so browsers and Google understand them too.
export const langs = ["en", "zh-hans", "zh-hant", "es", "fr"] as const;

export type Lang = (typeof langs)[number];

export function isLang(lang: string): lang is Lang {
  return (langs as readonly string[]).includes(lang);
}

// The big title on the home page: the rows of `top`, then `name`. Rows end in a
// space if the language needs one there, so together they read as a sentence.
export type Title = {
  top: string[];
  name: string;
  row: number; // from one row to the next; 1 is the font size
  doors: number[]; // which holes in `name` to fly through, in holes.ts order
};

// "Pearson" has four holes: P, e, a, o. The doors are P, a and o.
const pearson = { name: "Pearson", row: 0.95, doors: [0, 2, 3] };

// 吳 has holes 0 and 1. 品 is three boxes: 2 on top, 3 right and 4 left.
const pinsong = { name: "吳品宋", row: 1.25, doors: [2, 4, 3] };

type Words = Record<Page, string> & {
  language: string; // what this language calls itself
  short: string; // the same, for the language switcher
  languages: string; // tells screen readers what the switcher is
  title: Title;
  fullName: string;
  back: string;
  empty: string;
  intro?: string; // the About page; until it is written, that shows `empty`
};

// Everything the site says. Leave one out and TypeScript will complain.
export const words: Record<Lang, Words> = {
  en: {
    language: "English",
    short: "EN",
    languages: "Languages",
    title: { top: ["Hi, ", "I am "], ...pearson },
    fullName: "Pearson Wu",
    about: "About",
    blogs: "Blogs",
    project: "Project",
    back: "Back",
    empty: "Nothing here yet.",
    intro: "Hi, I am Pearson. I like cats ",
  },
  "zh-hans": {
    language: "简体中文",
    short: "简",
    languages: "语言",
    // The "，" in noto-title.json floats in the middle, as in Traditional
    // Chinese. Simplified has it at the bottom, so this one uses a plain comma.
    title: { top: ["你好,", "我是"], ...pinsong },
    fullName: "吳品宋",
    about: "关于",
    blogs: "博客",
    project: "项目",
    back: "返回",
    empty: "这里还什么都没有。",
  },
  "zh-hant": {
    language: "繁體中文",
    short: "繁",
    languages: "語言",
    title: { top: ["你好，", "我是"], ...pinsong },
    fullName: "吳品宋",
    about: "關於",
    blogs: "部落格",
    project: "專案",
    back: "返回",
    empty: "這裡還什麼都沒有。",
  },
  es: {
    language: "Español",
    short: "ES",
    languages: "Idiomas",
    title: { top: ["Hola, ", "soy "], ...pearson },
    fullName: "Pearson Wu",
    about: "Sobre mí",
    blogs: "Blog",
    project: "Proyecto",
    back: "Volver",
    empty: "Aún no hay nada aquí.",
  },
  fr: {
    language: "Français",
    short: "FR",
    languages: "Langues",
    title: { top: ["Hello, ", "je suis "], ...pearson, row: 1.02 },
    fullName: "Pearson Wu",
    about: "À propos",
    blogs: "Blog",
    project: "Projet",
    back: "Retour",
    empty: "Rien ici pour l’instant.",
  },
};
