# Background clock

[All Hiddify features](index.md){ .hi-back }

With `ntp.background`, the core corrects a wrong device clock without waiting for the time server at
start, and remembers the correction for the next run.

## Why use it

Shadowsocks 2022 refuses a client whose clock is more than 30 seconds off, VMess one that is more than
2 minutes off, and REALITY and certificates depend on the time too. The server only closes the
connection, so every proxy looks dead. sing-box's `ntp` corrects the time, but asks one server before
the start goes on: where that server is blocked, every start waits for it.

## How it gets past filtering

It does not. It only makes the protocols that send the time work on a device whose clock is wrong.

## How it works

- The start goes on at once. The servers are asked in the background, `server` first and then each of
  `fallback_servers`, 5 seconds at most each.
- The correction is saved in the cache file. The next run uses it from the first connection, until a
  server answers. It is dropped when it is more than 7 days old, or when 3 rounds of the servers fail:
  the clock may have been set right meanwhile.
- **No reload.** Each handshake reads the corrected time, so a new correction holds for the next
  connection. When it moves by 5 seconds or more, the monitoring tests every outbound again, and
  [keep top](groups/keep-top.md) starts its pick over if nothing had answered.
- When the user sets the device's clock while the core runs, the core sees it (the clock moved and the
  time since the start did not), adjusts the correction and asks the servers again.
- When no server answers it asks again after 5 seconds, then 10, 20 and up to every 10 minutes. It
  does not ask while the device sleeps or has no network, and asks when it is back.

## Configuration

```json
{
  "ntp": {
    "enabled": true,
    "background": true,
    "server": "time.apple.com",
    "fallback_servers": ["time.cloudflare.com", "162.159.200.1"],
    "interval": "12h"
  },
  "experimental": {
    "cache_file": { "enabled": true }
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `background` | bool | `false` | Do not wait for the server at start, and remember the correction. |
| `fallback_servers` | list of strings | | `host` or `host:port`, asked in turn when `server` does not answer. Only with `background`. |
| `interval` | duration | `30m` | How often the time is asked for after an answer. |

The other fields are sing-box's. `write_to_system` with `background` is a configuration error.

### Notes

- hiddify-core turns it on in the configs it builds, unless `enable-ntp` is false.
- Without a cache file nothing is remembered between runs.
- NTP is not authenticated, with or without `background`: whoever controls the network can give a
  wrong time, as they can block the connection.
- The log has `the device's clock is slow by 16m0s: corrected for the connections` as a warning.

## See also

- [Outbound monitoring](groups/monitoring.md)
