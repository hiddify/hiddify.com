# Sleep, wake and Wi-Fi rules

[All Hiddify features](index.md){ .hi-back }

Two things the network manager now follows that upstream misses: a desktop Linux machine going to
sleep and waking up, and a `wifi_ssid` or `wifi_bssid` rule that a hot reload adds. There is no
option for either.

## Why use it

- **Linux sleep and wake.** Upstream sing-box pauses and resets the network around a sleep only on
  Windows. On Linux a laptop that woke up kept the connections and DNS state of before the sleep:
  the TUN stalled until the network changed again or the core restarted (hiddify-app#2856).
- **Wi-Fi rules added by hot reload.** The core decides at start whether any rule needs the Wi-Fi
  state, and starts the Wi-Fi monitor only then. A rule with `wifi_ssid` or `wifi_bssid` that a hot
  reload added (for example, an option the user turns on while connected) saw an empty SSID and
  never matched.

## How it works

### Linux sleep and wake

On desktop Linux (not Android), the network manager listens on the system D-Bus to systemd-logind's
`org.freedesktop.login1.Manager.PrepareForSleep` signal, and handles it as the Windows power events:

- `PrepareForSleep(true)`, the machine going to sleep: the device is paused (timers and tests wait),
  and the network is reset (connections closed, DNS servers and HTTP clients reset).
- `PrepareForSleep(false)`, the machine awake: the device wakes, and in the background the network is
  reset again and the monitoring tests every outbound again. Unlike Windows' `EVENT_RESUME`, this is
  always a real resume, so it does not depend on a pause seen before.

Without a system bus, or without logind (another init, a container), there is nothing to listen to:
the core logs it at debug level and starts as before. The listener closes with the box.

### Wi-Fi rules added by hot reload

After a hot reload replaced the route or DNS rules, the network manager checks whether the new rules
(or their rule-sets) need the Wi-Fi state. If they do and no Wi-Fi monitor runs, it starts one, as it
would have at start: not when the platform has its own Wi-Fi monitor (Android, Apple), where the state
is read from the platform instead. It then reads the current state once, so the new rule matches at
once. The monitor closes with the box. `NeedWIFIState()` is true from then on.

## Configuration

Nothing to set. A rule like this one, which rejects connections from the `lan-share` inbound
unless the machine is on the `Home` Wi-Fi, can now be added by a hot reload:

```json
{
  "route": {
    "rules": [
      {
        "type": "logical",
        "mode": "and",
        "rules": [
          { "inbound": ["lan-share"] },
          { "wifi_ssid": ["Home"], "invert": true }
        ],
        "action": "reject"
      }
    ]
  }
}
```

## Notes

- The Linux listener needs read access to the system bus, which every user has on a normal desktop.
  It only listens; it takes no sleep inhibitor lock, so it does not delay a sleep.
- A hot reload that removes the last Wi-Fi rule leaves the monitor running until the box stops.
- The D-Bus path was tested with signals built in a test, not on a real suspend.

## See also

- [App considerations](../app_considerations.md)
- [sing-box route rules](https://sing-box.sagernet.org/configuration/route/rule/)
