import {
  Action,
  ActionPanel,
  Form,
  Icon,
  openExtensionPreferences,
} from "@vicinae/api";
import { useState } from "react";
import { copyPaths, readPreferences } from "../lib/clipboard";
import { COPY_FORMATS, CopyFormat, formatDefinition, formatPath, isCopyFormat } from "../lib/paths";

/**
 * Native file/folder picker. Used both as a standalone command and pushed from
 * the search command.
 */
export function BrowseForm() {
  const preferences = readPreferences();
  const [selection, setSelection] = useState<string[]>([]);
  const [format, setFormat] = useState<CopyFormat>(preferences.copyFormat);

  async function submit(values: Form.Values) {
    const paths = Array.isArray(values.paths) ? values.paths.map(String) : [];
    const chosen = typeof values.format === "string" && isCopyFormat(values.format) ? values.format : format;
    return copyPaths(paths, chosen, preferences.closeWindowAfterCopy);
  }

  const result =
    selection.length === 0
      ? formatDefinition(format).example
      : selection.map((path) => formatPath(path, format)).join("\n");

  return (
    <Form
      enableDrafts
      navigationTitle="Copy Path"
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Copy Path" icon={Icon.CopyClipboard} onSubmit={submit} />
          <Action
            title="Open Extension Preferences"
            icon={Icon.Cog}
            shortcut={{ key: ",", modifiers: ["cmd"] }}
            onAction={openExtensionPreferences}
          />
        </ActionPanel>
      }
    >
      <Form.FilePicker
        id="paths"
        title="Files and folders"
        info="Choose one or more entries. Each path is copied on its own line."
        allowMultipleSelection
        canChooseFiles
        canChooseDirectories
        onChange={(paths) => setSelection(paths)}
      />
      <Form.Dropdown
        id="format"
        title="Format"
        defaultValue={preferences.copyFormat}
        onChange={(value) => isCopyFormat(value) && setFormat(value)}
      >
        {COPY_FORMATS.map((item) => (
          <Form.Dropdown.Item key={item.value} title={item.title} value={item.value} />
        ))}
      </Form.Dropdown>
      <Form.Description title="Result" text={result} />
    </Form>
  );
}
