import { Clipboard, Toast, closeMainWindow, showHUD, showToast } from "@vicinae/api";
import { pathsToText, readPreferences } from "./lib/clipboard";
import { clipboardFilePaths, finderSelection } from "./lib/selection";

export default async function CopySelectedPath() {
  const preferences = readPreferences();
  const selected = await finderSelection();
  const paths = selected.length > 0 ? selected : await clipboardFilePaths();

  if (paths.length === 0) {
    await showToast({
      style: Toast.Style.Failure,
      title: "No selected file",
      message:
        process.platform === "darwin"
          ? "Select files in Finder, or copy them in a file manager first."
          : "Copy files in your file manager first, then run this command.",
    });
    return;
  }

  await Clipboard.copy(pathsToText(paths, preferences.copyFormat));
  await showHUD(paths.length === 1 ? "Path copied" : `${paths.length} paths copied`);

  if (preferences.closeWindowAfterCopy) {
    await closeMainWindow();
  }
}
