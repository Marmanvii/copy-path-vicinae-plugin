import {
  Action,
  ActionPanel,
  Icon,
  Keyboard,
  LaunchProps,
  List,
  openExtensionPreferences,
} from "@vicinae/api";
import { useEffect, useMemo, useState } from "react";
import { BrowseForm } from "./components/browse-form";
import { CopyPreferences, copyPaths, readPreferences } from "./lib/clipboard";
import { PathEntry, iconFor, kindLabel, makeEntry, resolveEntry, searchEntries } from "./lib/files";
import { COPY_FORMATS, CopyFormat, formatLabel, formatPath, toTildePath } from "./lib/paths";

const SEARCH_DEBOUNCE_MS = 180;
const SEARCH_LIMIT = 50;

function looksLikePath(value: string): boolean {
  return value.startsWith("/") || value.startsWith("~") || value.startsWith("./") || value.startsWith("../");
}

interface PathItemProps {
  entry: PathEntry;
  preferences: CopyPreferences;
}

function PathItem({ entry, preferences }: PathItemProps) {
  const primary = preferences.copyFormat;
  const copy = (format: CopyFormat) => copyPaths([entry.path], format, preferences.closeWindowAfterCopy);
  const alternatives = COPY_FORMATS.filter((format) => format.value !== primary);

  return (
    <List.Item
      title={entry.name}
      subtitle={toTildePath(entry.parent)}
      keywords={[entry.path]}
      icon={iconFor(entry)}
      accessories={[{ tag: kindLabel(entry) }]}
      actions={
        <ActionPanel>
          <Action
            title={`Copy ${formatLabel(primary)}`}
            icon={Icon.CopyClipboard}
            onAction={() => copy(primary)}
          />
          <ActionPanel.Submenu
            title="Copy as…"
            icon={Icon.Duplicate}
            shortcut={Keyboard.Shortcut.Common.CopyPath}
          >
            {alternatives.map((format) => (
              <Action key={format.value} title={format.title} onAction={() => copy(format.value)} />
            ))}
          </ActionPanel.Submenu>
          <Action.Paste
            title="Paste Path"
            icon={Icon.EnterKey}
            shortcut={{ key: "v", modifiers: ["cmd", "shift"] }}
            content={formatPath(entry.path, primary)}
          />
          <Action.ShowInFinder
            title="Show in File Manager"
            path={entry.path}
            shortcut={{ key: "o", modifiers: ["cmd", "shift"] }}
          />
          <Action.Open title="Open" icon={Icon.ArrowRightCircleFilled} target={entry.path} />
          <ActionPanel.Section>
            <Action.Push
              title="Browse Files and Folders…"
              icon={Icon.Folder}
              shortcut={{ key: "b", modifiers: ["cmd", "shift"] }}
              target={<BrowseForm />}
            />
            <Action
              title="Open Extension Preferences"
              icon={Icon.Cog}
              onAction={openExtensionPreferences}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}

function BrowseItem({ subtitle }: { subtitle: string }) {
  return (
    <List.Item
      title="Browse files and folders…"
      subtitle={subtitle}
      icon={Icon.Folder}
      actions={
        <ActionPanel>
          <Action.Push title="Open Picker" icon={Icon.Folder} target={<BrowseForm />} />
          <Action
            title="Open Extension Preferences"
            icon={Icon.Cog}
            onAction={openExtensionPreferences}
          />
        </ActionPanel>
      }
    />
  );
}

function cwdEntryFrom(props: LaunchProps<{ arguments: Record<string, string> }> | undefined): PathEntry | undefined {
  const cwd = props?.cwd;
  if (!cwd) return undefined;
  return resolveEntry(cwd) ?? makeEntry(cwd, "Directory");
}

export default function CopyPath(props?: LaunchProps<{ arguments: Record<string, string> }>) {
  const preferences = readPreferences();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PathEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length === 0) {
      setResults([]);
      setError(undefined);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const timer = setTimeout(() => {
      searchEntries(trimmed, SEARCH_LIMIT)
        .then((entries) => {
          if (cancelled) return;
          setResults(entries);
          setError(undefined);
        })
        .catch((reason: unknown) => {
          if (cancelled) return;
          setResults([]);
          setError(reason instanceof Error ? reason.message : String(reason));
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const typedEntry = useMemo(() => {
    const trimmed = query.trim();
    if (!looksLikePath(trimmed)) return undefined;
    return resolveEntry(trimmed);
  }, [query]);

  const entries = useMemo(
    () => results.filter((entry) => entry.path !== typedEntry?.path),
    [results, typedEntry],
  );

  const isSearching = query.trim().length > 0;
  const hasEntries = entries.length > 0 || typedEntry !== undefined;
  const cwdEntry = useMemo(() => cwdEntryFrom(props), [props]);

  return (
    <List
      filtering={false}
      isLoading={isLoading}
      navigationTitle="Copy Path"
      searchBarPlaceholder="Search files and folders, or paste a path"
      searchText={query}
      onSearchTextChange={setQuery}
    >
      {typedEntry !== undefined && (
        <List.Section title="Typed path">
          <PathItem entry={typedEntry} preferences={preferences} />
        </List.Section>
      )}

      {entries.length > 0 && (
        <List.Section title="Files and folders" subtitle={`${entries.length} matches`}>
          {entries.map((entry) => (
            <PathItem key={entry.path} entry={entry} preferences={preferences} />
          ))}
        </List.Section>
      )}

      {error !== undefined && (
        <List.Section title="File search">
          <List.Item
            title="File search is unavailable"
            subtitle={error}
            icon={Icon.Warning}
            actions={
              <ActionPanel>
                <Action.Push title="Browse Instead" icon={Icon.Folder} target={<BrowseForm />} />
                <Action
                  title="Open Extension Preferences"
                  icon={Icon.Cog}
                  onAction={openExtensionPreferences}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}

      {!isSearching && (
        <List.Section title="Pick a file or folder">
          {cwdEntry !== undefined && <PathItem entry={cwdEntry} preferences={preferences} />}
          <BrowseItem subtitle="Enter opens the native picker" />
        </List.Section>
      )}

      {isSearching && !hasEntries && error === undefined && (
        <List.Section title="No matches">
          <BrowseItem subtitle="Pick with the native file picker instead" />
        </List.Section>
      )}
    </List>
  );
}
