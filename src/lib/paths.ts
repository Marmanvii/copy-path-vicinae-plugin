import { homedir } from "node:os";
import { basename, dirname, resolve } from "node:path";

/**
 * The way a path is rendered before it lands in the clipboard.
 */
export type CopyFormat = "absolute" | "tilde" | "quoted" | "uri" | "name" | "parent";

export interface CopyFormatDefinition {
  value: CopyFormat;
  /** Human friendly label, also used for the preference dropdown. */
  title: string;
  /** Example output, shown in the picker form. */
  example: string;
}

const HOME = homedir();

export const COPY_FORMATS: CopyFormatDefinition[] = [
  { value: "absolute", title: "Absolute path", example: "/home/user/Documents/report.pdf" },
  { value: "tilde", title: "Home relative (~/…)", example: "~/Documents/report.pdf" },
  { value: "quoted", title: "Shell quoted", example: "'/home/user/My Documents/report.pdf'" },
  { value: "uri", title: "file:// URI", example: "file:///home/user/Documents/report.pdf" },
  { value: "name", title: "File name only", example: "report.pdf" },
  { value: "parent", title: "Parent folder", example: "~/Documents" },
];

const FORMAT_BY_VALUE = new Map(COPY_FORMATS.map((format) => [format.value, format]));

export function isCopyFormat(value: string | undefined): value is CopyFormat {
  return value !== undefined && FORMAT_BY_VALUE.has(value as CopyFormat);
}

export function formatDefinition(format: CopyFormat): CopyFormatDefinition {
  return FORMAT_BY_VALUE.get(format) ?? COPY_FORMATS[0];
}

export function formatLabel(format: CopyFormat): string {
  return formatDefinition(format).title;
}

/**
 * Expands a leading `~` and normalizes the result into an absolute path.
 */
export function toAbsolute(input: string): string {
  let expanded = input;
  if (input === "~") {
    expanded = HOME;
  } else if (input.startsWith("~/")) {
    expanded = `${HOME}/${input.slice(2)}`;
  }
  return resolve(expanded);
}

/**
 * Replaces the home directory prefix with `~` when possible.
 */
export function toTildePath(path: string): string {
  if (path === HOME) return "~";
  if (path.startsWith(`${HOME}/`)) return `~/${path.slice(HOME.length + 1)}`;
  return path;
}

/**
 * Wraps a path in single quotes so it can be pasted into a POSIX shell.
 * Embedded single quotes are escaped using the `'\''` idiom.
 */
export function quoteShell(path: string): string {
  return `'${path.split("'").join("'\\''")}'`;
}

export function toFileUri(path: string): string {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `file://${encoded}`;
}

export function formatPath(path: string, format: CopyFormat): string {
  const absolute = toAbsolute(path);
  switch (format) {
    case "tilde":
      return toTildePath(absolute);
    case "quoted":
      return quoteShell(absolute);
    case "uri":
      return toFileUri(absolute);
    case "name":
      return basename(absolute);
    case "parent":
      return toTildePath(dirname(absolute));
    default:
      return absolute;
  }
}
