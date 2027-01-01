# Log rotation (`output_max_size`)

[All Hiddify features](index.md){ .hi-back }

With `output_max_size` in `log`, each run writes a log file of its own, the files of the runs before
are kept zipped, and all of them together never grow past that size.

## Why use it

Upstream appends every run to one file and never shortens it. At `trace` or `debug` a busy proxy
writes hundreds of megabytes a day, and the lines of one run are hard to find among the others.

## How it works

- When the core starts, the `output` file of the run before is moved aside and zipped:
  `box.log` becomes `box-2026-12-22T10-35-15-123.zip`, named by the UTC time of its last line. The
  new run starts with an empty `box.log`.
- The newest `output_keep` zips are kept, older ones are removed.
- A run that fills its file is rotated the same way and goes on in a new one, so the newest lines are
  always there.
- `output_max_size` covers everything: the file in use takes at most a quarter of it, and the rest is
  for the file being zipped, its zip and the zips kept. The limit holds during a rotation too. When the
  zips do not fit in their quarter, the oldest go first.
- Zipping runs in the background, so a start does not wait for it. A file left by a process that ended
  before its zip was written is zipped at the next start.
- A log that had already grown too large is cut to its end the first time.

## Configuration

```json
{
  "log": {
    "level": "info",
    "output": "box.log",
    "output_max_size": "10MB",
    "output_keep": 3
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `output_max_size` | size | — | The most all files of this log take together, such as `10MB`. Unset: one file that is appended to and never shortened, as upstream. |
| `output_keep` | number | `3` | How many earlier files are kept, zipped. |

## Notes

- Only a regular file is rotated: `stderr`, `stdout`, a device such as `/dev/null` or a pipe is not.
- A hot reload keeps the run, and its file.
- On Windows a file that another process has open cannot be moved. It is appended to, and started over
  when it is full.

## See also

- [Bug fixes](../bugfix/v5.md)
