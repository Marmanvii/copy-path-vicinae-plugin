# Copy Path for Vicinae

Copy the path of any file or folder from [Vicinae](https://vicinae.com) — as an absolute path, a `~/`-relative path, a shell-quoted string, a `file://` URI, the file name alone, or the parent folder.

No dependencies, no background processes. It talks to Vicinae's own file index and file picker.

## Commands

| Command | What it does |
| --- | --- |
| **Copy Path** | Fuzzy-search Vicinae's file index, or paste a path (`~/Documents`, `/etc/hosts`, `./dist`), then copy it. |
| **Copy Path with Picker** | Pick one or more files and folders with the native picker and copy their paths, one per line. |

On an empty query the first row is **Browse files and folders…**, so `Enter` goes straight to the native picker. Type anything to search the index instead.

Both commands share the same copy actions, so you can always copy a different format than the one configured as default.

## Formats

| Format | Example |
| --- | --- |
| Absolute | `/home/user/Documents/report.pdf` |
| Home relative | `~/Documents/report.pdf` |
| Shell quoted | `'/home/user/My Documents/report.pdf'` |
| `file://` URI | `file:///home/user/Documents/report.pdf` |
| File name only | `report.pdf` |
| Parent folder | `~/Documents` |

Paths selected in the picker are joined with a newline, which is exactly what shells expect: `cp $(…)` or `rm a b c`.

## Preferences

- **Copy format** — used by the primary copy action (`Enter`) and pre-selected in the picker.
- **Close the window after copying** — off by default.

## Keyboard shortcuts

Vicinae maps `cmd` to `Ctrl` on Linux, so the shortcuts below work as `Ctrl+…` there.

| Shortcut | Action |
| --- | --- |
| `Enter` | Copy using the default format |
| `Ctrl/⌘ + Shift + C` | **Copy as…** submenu with every format |
| `Ctrl/⌘ + Shift + V` | Paste the path into the focused app |
| `Ctrl/⌘ + Shift + O` | Show the entry in the file manager |
| `Ctrl/⌘ + Shift + B` | Open the native picker |

## Install

### Development

```bash
git clone https://github.com/Marmanvii/copy-path-vicinae-plugin.git
cd copy-path-vicinae-plugin
npm install
npm run dev
```

Vicinae must be running. The commands show up with a `(Dev)` suffix and reload on save.

### Production build

```bash
npm run build
```

The build is written to Vicinae's local extension directory and is picked up on the next launch.

## Development notes

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # vici lint, validates the manifest
npm run build       # vici build
```

```
├── package.json            # extension manifest
├── assets/icon.png
└── src
    ├── copy-path.tsx       # search command
    ├── browse-path.tsx     # picker command
    ├── components
    │   └── browse-form.tsx
    └── lib
        ├── clipboard.ts    # copying + toasts + preferences
        ├── files.ts        # file index search, icons, entry metadata
        └── paths.ts        # path formatting
```

## Submitting to the Vicinae store

Copy the repository contents into a folder named `copy-path` under `extensions/` in the [vicinaehq/extensions](https://github.com/vicinaehq/extensions) repository and open a pull request. Nothing needs to be generated: `assets/icon.png` and `package-lock.json` are already committed.

## License

MIT
