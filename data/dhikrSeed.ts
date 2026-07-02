import rawHisn from "@/assets/data/hisn-al-muslim.json";
import { DhikrCategory, DhikrEntry, LanguageCode } from "@/types/app";

interface RawHisnSection {
  text?: string[];
  footnote?: string[];
}

type RawHisnDataset = Record<string, RawHisnSection>;

const colors = [
  "#F59E0B",
  "#7C3AED",
  "#1E7F64",
  "#0EA5E9",
  "#F97316",
  "#8B5CF6",
  "#14B8A6",
  "#DB2777"
];

const icons = ["book-open", "sun", "moon", "star", "activity", "map", "heart", "shield"];

const languageCodes: LanguageCode[] = ["ar", "en", "tr", "ur", "id"];

function slugify(index: number, title: string): string {
  return `hisn-${String(index + 1).padStart(3, "0")}-${title
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .slice(0, 48)}`;
}

function titleRecord(title: string): Record<LanguageCode, string> {
  return Object.fromEntries(languageCodes.map((language) => [language, title])) as Record<LanguageCode, string>;
}

const dataset = rawHisn as RawHisnDataset;
const sections = Object.entries(dataset).filter(([, section]) => Array.isArray(section.text));

export const dhikrCategories: DhikrCategory[] = sections.map(([title], index) => ({
  id: slugify(index, title),
  title: titleRecord(title),
  icon: icons[index % icons.length],
  color: colors[index % colors.length]
}));

export const dhikrSeed: DhikrEntry[] = sections.flatMap(([title, section], categoryIndex) => {
  const categoryId = dhikrCategories[categoryIndex].id;
  return (section.text ?? []).map((text, textIndex) => ({
    id: `${categoryId}-${String(textIndex + 1).padStart(3, "0")}`,
    categoryId,
    arabic: text,
    source: section.footnote?.[textIndex] ?? section.footnote?.join("\n") ?? title,
    repeat: 1
  }));
});

export const hasCompleteHisnDataset = dhikrCategories.length > 0 && dhikrSeed.length > 0;
