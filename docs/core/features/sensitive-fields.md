# Sensitive fields

[All Hiddify features](index.md){ .hi-back }

A list of option names that hold a server address, a credential, a key or a certificate. The schema
marks every such property with `x-sensitive: true`, and hiddify-core encrypts exactly these values
when a provider encrypts a config field by field.

## Why use it

A provider who hands out configs for the Hiddify app may want the user to run them without reading
the server, the UUID or the keys, while the user still tunes the rest: multiplex, ALPN, TLS
versions, fragments. That needs one shared answer to "which values are secret". Keeping it in one
place in the fork means the schema, the app's editor and the core's encryption agree.

## How it gets past filtering

It does not change traffic. It only changes what a user can read from a config.

## How it works

- `schema/h_sensitive.go` holds the list, by JSON field name: addresses (`server`, `server_name`,
  `address`, `host`, `path`, `headers`, ...), credentials (`uuid`, `password`, `private_key`,
  `short_id`, a call's `join_link` and `cookies`, ...) and certificates (`certificate`, `certificate_path`, pins, ...).
- The schema generator calls `IsSensitiveField` for every struct field it writes and adds
  `x-sensitive: true` to the property. A field of the same name is marked wherever it appears.
- hiddify-core (`v2/confenc`) encrypts the values of the marked fields of each outbound and
  endpoint as `"enc:..."` strings, and opens an `enc:` value only in a marked field, so a value
  moved to a field the app shows, such as `tag`, is refused. A config written by a version with a
  longer list needs an app as new as that version.
- Enum and tuning values (`alpn`, `min_version`, `cipher_suites`, `curve_preferences`,
  `multiplex`) are never in the list, so they stay editable.

## Configuration

There is no option. To add or remove a field, edit the map in `schema/h_sensitive.go` and run
`make schema`.

```json
{
  "type": "vless",
  "server": { "type": "string", "x-sensitive": true },
  "server_port": { "type": "integer" }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `x-sensitive` | boolean | absent | the property holds a secret that a provider may encrypt |

## Notes

- A name is matched alone, not by path: `path` is marked in every transport.
- Removing a name only stops new configs from encrypting it. Old configs that carry it encrypted
  still load.

## See also

- [App considerations](../app_considerations.md)
- [Proxy security](proxy-security.md)
