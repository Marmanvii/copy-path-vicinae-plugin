import { Clipboard } from "@vicinae/api";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const FINDER_SELECTION_SCRIPT = `if application "Finder" is not running then
  return ""
end if
tell application "Finder"
  set theSelection to selection
  set output to ""
  repeat with anItem in theSelection
    set output to output & (POSIX path of (anItem as alias)) & linefeed
  end repeat
  return output
end tell`;

export async function finderSelection(): Promise<string[]> {
  if (process.platform !== "darwin") return [];
  try {
    const { stdout } = await execFileAsync("osascript", ["-e", FINDER_SELECTION_SCRIPT], { timeout: 5000 });
    return dedupe(stdout.split("\n").map((line) => line.trim()).filter((line) => line.length > 0));
  } catch {
    return [];
  }
}

export async function clipboardFilePaths(): Promise<string[]> {
  const content = await Clipboard.read();
  const paths: string[] = [];

  for (const url of content.urls ?? []) {
    paths.push(...fromFileUrl(url));
  }

  if (content.file) {
    paths.push(content.file);
  }

  for (const line of (content.text ?? "").split(/\r?\n/)) {
    paths.push(...fromFileUrl(line.trim()));
  }

  return dedupe(paths);
}

function fromFileUrl(value: string): string[] {
  if (!value.startsWith("file://")) return [];
  try {
    return [decodeURIComponent(new URL(value).pathname)];
  } catch {
    return [];
  }
}

function dedupe(paths: string[]): string[] {
  return Array.from(new Set(paths));
}
