# Flatpak and AppImage in process rules (Linux)

[All Hiddify features](index.md){ .hi-back }

On desktop Linux, route rules can name a Flatpak app by its app id with `package_name`, and an AppImage by
its `.AppImage` file with `process_path` or `process_name`. There is no option: the process lookup reports
these names whenever a rule needs it.

## Why use it

`process_path` matches the program a connection comes from. That does not work for two common ways of
installing apps on Linux:

- **Flatpak**: every app runs in a sandbox where its program is `/app/bin/...` (or a runtime path such as
  `/usr/bin/...`), the same for every app.
- **AppImage**: the app runs from a new folder `$TMPDIR/.mount_<random>` each time it starts, so its path
  changes on every launch.

## How it works

The process lookup finds the process that owns a connection's socket, as upstream does, then adds:

- **Flatpak.** A process in another mount namespace than the core may be in a sandbox. Its
  `/proc/<pid>/root/.flatpak-info` is read, and `name=` of the `[Application]` group (for example
  `org.mozilla.firefox`) is reported as a package name. Every process of the sandbox reports it.
- **AppImage.** A program that runs from a `.mount_*` folder reports, besides its own path, the file in the
  `APPIMAGE` variable the AppImage runtime sets (for example `/home/me/Apps/Foo.AppImage`). When the runtime
  also set `APPDIR`, the program must be inside that folder, so a program the app starts from elsewhere, which
  inherits the variable, is not taken for the AppImage.

The files are read once per process that has a socket, each time the lookup's one-second cache is rebuilt.
The sandbox's files belong to the sandbox, so `.flatpak-info` is opened without following a symbolic link,
and read only if it is a regular file, at most 1 MB. A FUSE mount (the sandbox's, or the one an AppImage runs
from) can hold a read, so `.flatpak-info` and an AppImage's environment are read in the background with a
200 ms limit; a read that takes longer is left to finish on its own, and that process is not looked up again
until it does.

## Configuration

```json
{
  "route": {
    "rules": [
      { "package_name": ["org.mozilla.firefox"], "outbound": "proxy" },
      { "process_path": ["/home/me/Apps/Foo.AppImage"], "outbound": "direct" },
      { "process_name": ["Foo.AppImage"], "outbound": "direct" }
    ]
  }
}
```

| Rule field | Matches on Linux |
|---|---|
| `package_name`, `package_name_regex` | the app id of a Flatpak app |
| `process_path`, `process_path_regex` | the program's path, and for an AppImage also its `.AppImage` file |
| `process_name` | the file name of either path |

## Notes

- The core must be able to read `/proc/<pid>` of the app: run as root, or as the same user as the app.
- These names come from the app's own process. A local program can pretend to be a Flatpak app (in a user
  namespace of its own) or an AppImage (by setting the variables), so use these rules to route apps, not to
  stop a local user from getting around a block.
- Android is unchanged: package names there come from the package manager.
- Flatpak was checked with a test of the parsing only, not with a real Flatpak install.

## See also

- [sing-box route rules](https://sing-box.sagernet.org/configuration/route/rule/)
