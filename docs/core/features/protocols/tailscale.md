# Tailscale

[All Hiddify features](../index.md){ .hi-back }

A Tailscale endpoint (`"type": "tailscale"`) puts the core in your
[Tailscale](https://tailscale.com) network, a private network between your own devices. It comes
from [sing-box](https://sing-box.sagernet.org/configuration/endpoint/tailscale/), which documents
its options. This page is about what Hiddify does differently.

## When Tailscale cannot start

Only the Tailscale endpoint fails. The core starts, and the other servers in the config work.

- The log has an error line: `Tailscale failed to start, everything else runs without it: …`, with
  the reason.
- The status of the endpoint is `failed`, and the reason is shown after its name. In the Tailscale
  status the state is `Failed`, and the state text has the reason.
- A connection sent to the endpoint fails with `Tailscale failed to start: …`. It never goes out
  another way instead.

The endpoint stays down until the core starts again, or until a reload changes its options.

There is one exception. A DERP server that checks its clients with this endpoint
(`verify_client_endpoint`) lets nobody in without it. When the endpoint failed before the server starts, the core does not start either and
says why.

## A corrupt state file

Tailscale keeps the login of the device in the file `tailscaled.state` in `state_directory`. When
the device loses power while the file is written, it can be left empty or cut short.

The core then renames the file to `tailscaled.state.corrupt-<time>`, writes a warning to the log,
and starts Tailscale without a login. Log in again, or set `auth_key` in the config. The old
file is never deleted, because it may still hold the keys of the device. Delete it yourself when you
do not need it.

A file that is only unreadable, for example because of its permissions, is left where it is, and the
endpoint fails with that error.

## The control connection uses port 443

The control server is reached over port 443, inside TLS, and never over an unencrypted request on port 80, which filtered networks block or
recognize. Since sing-box 1.15.0-beta.6 upstream's own client, [sing-tailscale](https://github.com/SagerNet/sing-tailscale), works this
way; the environment variable `TS_FORCE_NOISE_443` has no effect any more. Port 80 is still used when `control_url` starts with `http://`.

## Files

- `protocol/tailscale/h_start_failure.go`: the failed start and the corrupt state file

## Sources and credits

- [sing-box](https://github.com/SagerNet/sing-box): the Tailscale endpoint.
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): the idea and the first version of
  the failed start and the corrupt state file.

## See also

- [All Hiddify features](../index.md)
