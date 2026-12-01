import { Clipboard, Toast, closeMainWindow, getPreferenceValues, showToast } from "@vicinae/api";
import { CopyFormat, formatDefinition, formatPath, isCopyFormat } from "./paths";

export interface CopyPreferences {
  copyFormat: CopyFormat;
  closeWindowAfterCopy: boolean;
}

interface RawPreferences {
  copyFormat?: string;
  closeWindowAfterCopy?: boolean;
}

export function readPreferences(): CopyPreferences {
  const values = getPreferenceValues<RawPreferences>();
  return {
    copyFormat: isCopyFormat(values.copyFormat) ? values.copyFormat : "absolute",
    closeWindowAfterCopy: values.closeWindowAfterCopy === true,
  };
}

export function pathsToText(paths: string[], format: CopyFormat): string {
  return paths.map((path) => formatPath(path, format)).join("\n");
}

function preview(text: string): string {
  const singleLine = text.replace(/\s*\n\s*/g, " · ");
  return singleLine.length > 90 ? `${singleLine.slice(0, 89)}…` : singleLine;
}

/**
 * Copies every path using the requested format, one path per line, then
 * reports the result with a toast.
 */
export async function copyPaths(paths: string[], format: CopyFormat, closeWindow: boolean): Promise<boolean> {
  if (paths.length === 0) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Nothing to copy",
      message: "Select at least one file or folder.",
    });
    return false;
  }

  const text = pathsToText(paths, format);
  await Clipboard.copy(text);

  const title =
    paths.length === 1 ? `${formatDefinition(format).title} copied` : `${paths.length} paths copied`;

  await showToast({ style: Toast.Style.Success, title, message: preview(text) });

  if (closeWindow) {
    await closeMainWindow();
  }

  return true;
}
