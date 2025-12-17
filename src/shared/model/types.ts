export type Category = "work" | "personal" | "rest";
export type Reminder = "15m" | "1h" | "1d";
export type ThemeMode = "light" | "dark";

export type Language =
  | "ru"
  | "en"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "pt-br"
  | "zh-cn"
  | "ja"
  | "uk"
  | "pl"
  | "tr";

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string; // ISO
  end?: string; // ISO
  category: Category;
  color?: string;
  reminders?: Reminder[];
}

export const CATEGORY_OPTIONS: {
  value: Category;
  label: string;
  color: string;
}[] = [
  { value: "work", label: "Работа", color: "#1976d2" },
  { value: "personal", label: "Личное", color: "#9c27b0" },
  { value: "rest", label: "Отдых", color: "#2e7d32" },
];

export const REMINDER_OPTIONS: {
  value: Reminder;
  label: string;
  ms: number;
}[] = [
  { value: "15m", label: "За 15 минут", ms: 15 * 60 * 1000 },
  { value: "1h", label: "За 1 час", ms: 60 * 60 * 1000 },
  { value: "1d", label: "За 1 день", ms: 24 * 60 * 60 * 1000 },
];

export const SUPPORTED_LANGUAGES: Language[] = [
  "ru",
  "en",
  "es",
  "fr",
  "de",
  "it",
  "pt-br",
  "zh-cn",
  "ja",
  "uk",
  "pl",
  "tr",
];

export const LANGUAGE_LOCALE_MAP: Record<Language, string> = {
  ru: "ru-RU",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  "pt-br": "pt-BR",
  "zh-cn": "zh-CN",
  ja: "ja-JP",
  uk: "uk-UA",
  pl: "pl-PL",
  tr: "tr-TR",
};

export function formatMonthTitle(date: Date, language: Language) {
  const locale = LANGUAGE_LOCALE_MAP[language] || "ru-RU";
  const s = date.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function getCategoryColor(category: Category) {
  return CATEGORY_OPTIONS.find((c) => c.value === category)?.color || "#1976d2";
}



