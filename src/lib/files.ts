import { FileSearch, Icon } from "@vicinae/api";
import { existsSync, statSync } from "node:fs";
import { basename, dirname, extname } from "node:path";

export type PathCategory = "Directory" | "Image" | "Video" | "Audio" | "Document" | "Archive" | "Application" | "Other";

export interface PathEntry {
  /** Absolute path, without a trailing slash unless it is the root. */
  path: string;
  name: string;
  parent: string;
  category: PathCategory;
  mimeType?: string;
  /** Populated when the entry could be stat'ed. */
  isDirectory: boolean;
}

const CODE_EXTENSIONS = new Set([
  "c", "cc", "cpp", "css", "go", "h", "hpp", "html", "java", "js", "jsx", "json", "lua", "php",
  "py", "rb", "rs", "sh", "sql", "svelte", "swift", "toml", "ts", "tsx", "vue", "xml", "yaml", "yml", "zsh",
]);

const TEXT_EXTENSIONS = new Set(["csv", "log", "markdown", "md", "rst", "txt"]);

const ARCHIVE_EXTENSIONS = new Set(["7z", "bz2", "gz", "rar", "tar", "tgz", "xz", "zip", "zst"]);

function normalize(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function makeEntry(path: string, category: PathCategory = "Other", mimeType?: string): PathEntry {
  const normalized = normalize(path);
  return {
    path: normalized,
    name: basename(normalized) || normalized,
    parent: dirname(normalized),
    category,
    mimeType,
    isDirectory: category === "Directory",
  };
}

/**
 * Reads filesystem metadata for a path typed by the user or picked with the
 * native picker. Returns `undefined` when the path does not exist.
 */
export function resolveEntry(input: string): PathEntry | undefined {
  try {
    const stats = statSync(input);
    if (stats.isDirectory()) {
      return { ...makeEntry(input, "Directory"), isDirectory: true };
    }
    return { ...makeEntry(input, guessCategory(input), undefined), isDirectory: false };
  } catch {
    return existsSync(input) ? makeEntry(input) : undefined;
  }
}

function guessCategory(path: string): PathCategory {
  const extension = extname(path).slice(1).toLowerCase();
  if (ARCHIVE_EXTENSIONS.has(extension)) return "Archive";
  if (TEXT_EXTENSIONS.has(extension)) return "Document";
  return "Other";
}

export async function searchEntries(query: string, limit = 50): Promise<PathEntry[]> {
  const files = await FileSearch.search(query, { limit });
  return files.map((file) => makeEntry(file.path, file.category, file.mimeType));
}

export function iconFor(entry: PathEntry): Icon {
  if (entry.isDirectory) return Icon.Folder;

  const extension = extname(entry.path).slice(1).toLowerCase();
  if (CODE_EXTENSIONS.has(extension)) return Icon.Code;
  if (TEXT_EXTENSIONS.has(extension)) return Icon.Text;

  switch (entry.category) {
    case "Image":
      return Icon.Image;
    case "Video":
      return Icon.FilmStrip;
    case "Audio":
      return Icon.Music;
    case "Application":
      return Icon.AppWindow;
    case "Archive":
      return Icon.BlankDocument;
    default:
      return Icon.BlankDocument;
  }
}

export function kindLabel(entry: PathEntry): string {
  if (entry.isDirectory) return "Folder";
  const extension = extname(entry.path).slice(1).toUpperCase();
  return extension.length > 0 ? extension : "File";
}
