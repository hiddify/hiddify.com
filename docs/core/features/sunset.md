# Sunset changes

[All Hiddify features](index.md){ .hi-back }

A sunset change keeps an old way of connecting for servers that a client update broke, for a
while, and then retires it on a date written in the binary. Meanwhile the app tells the users of
those servers that the server needs an update. There is no option: the changes and their dates are
in the code (`hiddify/sunset`).

## Why use it

Sometimes a client has to change what it sends on the wire: to keep its fingerprint close to
current browsers, or because new servers require it. Servers that have not caught up then stop
answering, and their users see only "not responding" after the update. A sunset change lets the
client keep the old way for exactly those servers, tells their users why they should get the server
updated, and gives a fixed date after which the old way is gone, in updated and not updated clients
alike.

## How it gets past filtering

It does not by itself. A change keeps a server reachable that a stricter client would lose, and
the old way is taken only for servers that need it.

## How it works

A change has an id and three dates:

| Date | What happens |
|---|---|
| `Since` | The change ships. The old way is taken silently where it is needed. |
| `WarnFrom` | The app warns the users of a server that still takes the old way that the server needs an update, and names `RemoveAt`. |
| `RemoveAt` | The old way is off. Clients that were not updated retire it too, by the date in their binary; the code is deleted in a later release. |

- The component that takes the old way for an outbound (the REALITY client, for example) calls
  `sunset.Watch` with the outbound's context and a probe that says whether it takes the old way now.
- The outbound manager gives each outbound a `sunset.Subject` in the context it is created with, and
  forgets it when the outbound is removed or replaced. `adapter.SunsetWarnings(manager, tag, now)`
  returns the changes the outbound takes now whose warning has started.
- hiddify-core sends them to the app in `OutboundInfo.needs_upgrade` (id, `warn_from`,
  `remove_at`). The app shows a mark on the proxy, a note in its details, and a mark on the active
  profile when a proxy in use needs an update. An id the app does not know is shown with a generic
  text and its date.

The changes:

| Id | Since | WarnFrom | RemoveAt | Old way |
|---|---|---|---|---|
| `reality_classical_key_share` | 2026-12-05 | 2027-02-05 | 2027-03-15 | A REALITY outbound without `key_share` is `auto`: a server that does not answer the hybrid post-quantum ClientHello is tried once with the classical one ([REALITY in Hiddify](reality-hiddify.md)). From `RemoveAt`, unset is `hybrid`. hiddify-app #2456. |

## Configuration

Nothing to configure. To leave a change's old way now, set the option it stands in for: for
`reality_classical_key_share`, `"key_share": "hybrid"` in the outbound's `tls.reality`.

## Notes

- The dates are compared with the device clock.
- A new change is one entry in `hiddify/sunset/sunset.go` (`Changes`), a `Watch` where the old way
  is taken, and a text for its id in the app. Its tests check that the dates are in order.
- An outbound at rest (keep top) creates nothing and takes no old way until it is loaded.

## See also

- [REALITY in Hiddify](reality-hiddify.md)
- [Proxy security](proxy-security.md): the other mark the app shows on a proxy
