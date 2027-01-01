# Call tunnel

[All Hiddify features](../index.md){ .hi-back }

The call tunnel carries proxy traffic inside a video call on a public conferencing service: VK
Calls, Yandex Telemost, Dion, WB Stream, Bitrix24 or Blink. One side runs the inbound
`"type": "call"` and the other side runs the outbound `"type": "call"`. Both join the same
call, and the data travels as the call's video frames or WebRTC data channels. It was ported
from sing-box-extended.

**Not tested on any of these services in Hiddify.** Testing needs accounts on them. What was
tested is the tunnel against small servers of our own that play a part of a service. See
[What is tested](#what-is-tested) for each platform. Expect to debug it yourself.

## Why use it

- The network allows only a short list of domestic services, and video calls on one of them
  still work.
- Every other proxy is blocked, and you accept low speed and an unstable link to get through.

Choose a normal proxy whenever one works. This tunnel is slower, depends on someone else's
service, and needs a real account on it.

## How it gets past filtering

The client never connects to your server. It connects only to the call service's own web,
signaling and media servers, the same way a browser does when it joins a call. To the filter,
the traffic is a video call to a service that it allows. The data inside the call is encrypted
and, in video mode, packed into frames that start like VP8 video.

Limits:

- **Account bans.** The server side uses your own account. The service can see a call that
  runs all day with a non-human video stream and can block the account.
- **Speed limits.** The service limits the bitrate of video and data channels, so the tunnel is
  much slower than a direct proxy. The speed has not been measured in Hiddify.
- **Service changes.** The code imitates each service's web client: hard-coded API versions,
  a Chrome user agent, and, for Telemost, values scraped from the web page. When a service
  changes its client or API, the tunnel stops working until the code is updated.
- **Captcha on VK.** The VK client side joins as an anonymous guest. VK may ask for a captcha.
  The log then shows "vk-auth: solve the captcha to continue: http://127.0.0.1:PORT/". Open
  that address in a browser on the same device within 5 minutes, or the connection fails.
- **The link is the key.** The encryption key comes from the call link. Anyone who has the
  link, including the service, can read the tunnel and use your server as a proxy. Keep the
  link private. On Blink the link is only the number of a chat, which is easy to guess, so there
  the members of the chat are what guards the tunnel: add nobody else to it.
- It does not help when the service itself is blocked or when the filter limits video calls.

## How it works

- **Server side (inbound).** It logs in to the service with your account and creates a call,
  or joins the call in `join_link`. If it creates the call, it writes the link to the log, for
  example "call[vk]: join_link=…". Connections that arrive through the call go to the router
  like those of any other inbound. The inbound does not listen on a port.
- **Client side (outbound).** It joins the call in `join_link` as a guest, without an account,
  except on Blink, where both sides need one. It carries TCP and UDP.
- **Data path.** Each connection is a numbered stream inside one tunnel. The tunnel uses one of
  two carriers:
  - Video: data is encrypted with XChaCha20-Poly1305 and sent as frames of a VP8 video track,
    and on some services also a screen-share track. A lost frame is lost, and the app's own
    connection suffers for it. In the mode `video+kcp`, KCP runs over the frames and sends what
    was lost again.
  - Data channel: data is sent over the call's WebRTC data channel.
- **Start-up.** Both sides connect when sing-box starts. The server side is connected as soon as
  it has joined the call: it stays in that one call and waits for the client, however long that
  takes. When a try fails (the login, or creating or joining the call), the side logs the error
  and tries again after 5 seconds, then 10 seconds, then 30 seconds, then every minute until
  sing-box stops. Connections to the outbound wait for its first try. While it is not connected,
  they fail with "call: not connected to the call yet". A server side whose
  call ends later is not always tried again: see "Known limitations" below.
- **Reconnects.** When the call reconnects, or the client joins late, connections that arrive
  through it go to the router, so route rules keep working. The client joins again by itself
  when its call drops, and new connections use the new session. When it gives up, the outbound
  connects from the start, with the waits above.
- **Shutdown.** When the inbound or the outbound is closed, it leaves the call.

## Configuration

Needs the `with_call` build tag. Without it, a config with `"type": "call"` fails with "Call is
not included in this build, rebuild with -tags with_call".

Server (inbound):

```json
{
  "type": "call",
  "tag": "call-in",
  "platform": "vk",
  "join_link": "https://vk.ru/call/join/AbCdEf123",
  "cookies": [
    { "name": "<cookie name>", "value": "<cookie value>" },
    { "name": "<cookie name>", "value": "<cookie value>" }
  ]
}
```

Client (outbound):

```json
{
  "type": "call",
  "tag": "call-out",
  "platform": "vk",
  "join_link": "https://vk.ru/call/join/AbCdEf123"
}
```

The link and the cookies above are placeholders. Use the link of a call you created, and the
cookies of your own logged-in browser session.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `platform` | string | none, required | The service: `vk`, `telemost`, `dion`, `wbstream`, `bitrix` or `blink`. It is not guessed from the link. |
| `join_link` | string | `""` | The call to join. Required on the outbound. On the inbound, leave it empty to create a new call and read its link from the log. |
| `mode` | string | see below | How data is carried: `dc` (data channel), `video` or `video+kcp`. The table below says which platform has which. On `wbstream` and `bitrix` both sides must use the same mode. On `vk` and `blink` the server side finds out what the client uses. |
| `cookies` | list of `{name, value}` | `[]` | The cookies of your logged-in session on the service. Inbound only, except on `blink`. |
| `credentials_path` | string | `""` | `blink` only, both sides. The **name** of the file that keeps the login, for example `blink.json`. See [The credentials file](#the-credentials-file). |
| `email` | string | `""` | Inbound, `dion` only. With `password`, logs in without cookies, or again when the refresh cookie is missing or expired. |
| `password` | string | `""` | Inbound, `dion` only. Goes with `email`. |
| `read_buffer` | number | `32768` | Read buffer size, in bytes, for data-channel tunnels. |
| `max_buffered_amount` | number | `1048576` | How many bytes may wait to be sent on a data channel. When more waits, the connections wait too. 0 or less is the default. |

The usual dial fields (`detour`, `bind_interface` and the rest) also work. The tunnel uses them
to reach the call service: its web and signaling servers, the DNS lookups for them, and TURN
servers over TCP. The media that goes over plain UDP does not use them: it leaves from the
device's own network interfaces, also with a `detour`.

### Platforms

| `platform` | Service | Inbound | `join_link` | `mode` |
|---|---|---|---|---|
| `vk` | VK Calls | yes | A VK call link. The last part of the path is the call token. | on the outbound `video+kcp`; anything else is video |
| `telemost` | Yandex Telemost | yes | A Telemost conference link. | not used, video |
| `dion` | Dion | yes | `https://dion.vc/event/<slug>`, `dion://<slug>` or the slug alone. | not used, video |
| `wbstream` | WB Stream | yes | `https://stream.wb.ru/room/<id>`, `wbstream://<id>` or the id alone. | `dc` (default) or `video` |
| `bitrix` | Bitrix24 | **no** | `https://<portal>/video/<alias>` | `video` (default) or `dc` |
| `blink` | Blink | yes | `blink://<chat id>`, the id alone, or the invite link `https://blinkmap.com/…/join/<key>` of a chat you are in. | `video`, `video+kcp` or `dc`. Empty: the inbound finds it out, the outbound uses `video`. |

`video+kcp` needs this version or a later one on both sides. An older server side takes nothing
from such a client.

### Cookies

`cookies` is a JSON list of `{"name": …, "value": …}` objects, the format that browser cookie
export extensions produce. Other fields in those objects are ignored. Entries without a name
are skipped. Copy the cookies of a browser where you are logged in to the service. What each
service needs, as far as the code shows:

- `vk`: your vk.ru login cookies. The code sends them to login.vk.ru to get a token.
- `telemost`: your Yandex login cookies. The code sends them to the Telemost API.
- `dion`: the code reads `vc-refresh-token` and `vc-access-token`. If `vc-refresh-token` is
  missing or rejected and `email` and `password` are set, it logs in with them instead. With
  `email` and `password`, the list can be empty. Without them, it must not be.
- `wbstream`: `wb_access_token`, or `__wb_device_id` with `wbx-refresh`, `x_wbaas_token`,
  `_wbauid` and `wbx-validation-key`, or best all of them. The access token is used first. When it
  is missing or refused, the others get a new one, as in earlier versions.
- `blink`: `blink_refresh_token`, or `blink_access_token`. They are not cookies of the website but
  the entries of a credentials file. It is simpler to set `credentials_path` and log in.

The cookies and the password are as powerful as your account login. Anyone who reads your
config can use your account.

### Blink

Both sides need a Blink account, and both accounts must be in the chat whose call they join. The
service was added from sing-box-extended and has never been tried with a real account.

```json
{
  "type": "call",
  "tag": "call-out",
  "platform": "blink",
  "join_link": "blink://123456",
  "mode": "video+kcp",
  "credentials_path": "blink.json"
}
```

1. Start sing-box with `credentials_path` set. When there is no login yet, the log shows "call[blink]:
   log in: open this link on the phone with the Blink app: https://blinkmap.com/…". Open it on a phone where you
   are logged in to Blink, and approve. The link works for some minutes, and then the log shows a new one. Who
   opens it logs sing-box in to **their** account, so do not pass the log on meanwhile.
2. The login is kept in the credentials file and renewed by itself. When Blink no longer takes it,
   the log shows a new link.
3. On the server, leave `join_link` empty once: it creates a group chat and writes its link to the log.
   Then put that link in `join_link`, or a new chat is made at every start. Add the client's
   account to the chat in the Blink app.

Use a different file on each device, and do not copy one: a refresh token works once, so the
device that uses it first logs the other out. Several calls in one sing-box can share a file.

### The credentials file

sing-box writes the credentials file by itself, and a config can come from a subscription. So
`credentials_path` cannot point anywhere it likes:

- It is a file name, not a path. The file is always in the folder `data/call` of sing-box's
  working directory. A name with `/`, `\` or `:`, a name that starts with a dot, and `..` make the
  config fail to load, on every platform, with "call: credentials_path must be a file name without
  folders". A symbolic link that leads out of the folder is not followed.
- Only its owner can read the file (mode 0600, the folder 0700). On Windows the file has the
  permissions of the folder that it is in.
- What it holds is never written to the log, nor is a part of it in an error.
- It is a list of `{"name": …, "value": …}`, the form of `cookies`. When the file has a login, it is used and
  `cookies` is not.

A config can still name the file of another profile in the same folder. That profile then uses your
Blink account for its call. The tokens go only to Blink. Give each profile a file name of its own, and do
not add profiles that you do not trust.

### Notes

- `bitrix` works only as an outbound. An inbound with `"platform": "bitrix"` fails with "call:
  unsupported platform bitrix", so a Hiddify server cannot be the other side.
- The outbound accepts `cookies`, but they are used on `blink` only: on the others the client
  always joins as a guest.
- Received data that an app does not read is held up to 4 MB for each connection and 8 MB for the whole
  tunnel. When that is full and the app read nothing for 5 seconds (at once with plain video, which cannot
  slow the other side down), that connection is closed and the others go on.
- One UDP socket can talk to many destinations. IPv6 destinations are not carried.
- `memory_limit` is accepted and has no effect. `max_buffered_amount` had none in earlier versions.
- On `wbstream`, a `mode` other than `dc` or `video` makes the config fail to load with
  "call: unknown wbstream mode …, use dc or video". `blink` refuses an unknown mode in the same way.
- On `vk`, when the service moves the call to its own media server ("server topology"), the
  tunnel cannot go on in that call. The outbound says so in the log and connects from the start.
- On `telemost`, when the relay fails to start, the error is logged and sing-box keeps running.
- On `vk`, the log does not show the call's join token, which is part of the tunnel key.
- When the server side creates a new call, the link changes each time it connects. Set
  `join_link` on the inbound to keep it the same.

## Known limitations

These gaps are known and not fixed yet. They were found by reading the code. Like the rest of
this feature, they have not been seen on a real call. Each one is marked `TODO(hiddify)` in the
source, at the place named here.

1. **On the server side, a call session that ends by itself is not always started again.** The
   inbound connects once and keeps what that connect gave it. The tunnel is then down until
   sing-box restarts.
    - Server side, `dion`: there is no rejoin. The session is over when its media connection
      (ICE) or its signaling connection dies (`ConnectCreator` in
      `transport/call/dion/connect.go`).
    - Server side, `vk`: the session joins the call again when its signaling connection drops,
      but it stops for good when the service answers a rejoin without a signaling address. The
      log then shows "[vk-ws] no wt_endpoint in join response" (`Run` in
      `transport/call/vk/creator.go`).
    - Server side, `telemost`, `wbstream` and `blink`: these join again until the inbound is closed.
    - Later fix: the server side reports its end too, and the inbound connects again with the
      waits of a failed connect, as the outbound does.
2. **The VK server side serves data-channel clients itself, past the router.** The `vk` inbound
   also serves a client that sends on the call's "tunnel" data channel instead of video. For
   such a client it opens the destinations itself, with the inbound's dial fields (directly,
   when none is set). Route rules, DNS rules and other outbounds do not apply to that traffic.
   Hiddify's VK client always uses video, so only another program that has the call link reaches
   this path (`handleDCMessage` in `transport/call/vk/relay.go`). Later fix: hand these
   connections to the inbound like the video ones, which needs a VK account to check, or remove
   data-channel mode from the VK server side.

## What is tested

No platform was ever tried on its real service in Hiddify. "Taken over" means: the code follows
sing-box-extended, and whether the service accepts it is not known.

| `platform` | Tested with a server of our own | Taken over, not verified |
|---|---|---|
| `vk` | The choice between the two API addresses, the choice between plain video and `video+kcp` on the server side, the end of a session. | The web API address `web.api.vk.ru` with its form fields and headers (the earlier address is asked when it fails), the end of a call with server topology, KCP in a real call. |
| `telemost` | Reading the client versions from the new page, from the earlier page, and the fixed versions when both fail. The peer connections. | The form of the new page and the fixed versions. |
| `wbstream` | The login with `wb_access_token` and the earlier one. A LiveKit session with two peer connections and a data channel. | That the website keeps its token in `wb_access_token`. |
| `bitrix` | The LiveKit session, as for `wbstream`. | Everything about Bitrix24 itself. |
| `dion` | Nothing of Dion. | Everything. |
| `blink` | The whole tunnel against a server that plays Blink and LiveKit: TCP and UDP in all modes, a dropped signaling connection, a call that ends, the login and its renewal. | Every address, field and answer of Blink, and LiveKit with one peer connection on a real server. |

For all of them, that names are resolved by sing-box's DNS and TURN over TCP uses the dial fields is
tested on its own, without a service.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): the call tunnel, its inbound and outbound, and the clients for VK, Telemost, Dion, WB Stream, Bitrix24 and Blink were ported from it.
- [kulikov0/headless-client](https://github.com/kulikov0/headless-client): makes the service clients send Chrome's TLS, HTTP/2 and DTLS fingerprint.
- [pion](https://github.com/pion): the WebRTC libraries (RTP, data channels, interceptors) that carry the call.
- [xtaci/kcp-go](https://github.com/xtaci/kcp-go): the reliable stream over the video tracks.

Related projects:

- [kulikov0/whitelist-bypass](https://github.com/kulikov0/whitelist-bypass): tunnels through the media servers of VK and Yandex Telemost calls.
- [openlibrecommunity/olcrtc](https://github.com/openlibrecommunity/olcrtc): tunnels through online meeting services.
- [cacggghp/vk-turn-proxy](https://github.com/cacggghp/vk-turn-proxy): carries WireGuard or Hysteria through the TURN servers of VK calls.
- [jaykaiperson/lionheart](https://github.com/jaykaiperson/lionheart): a similar tunnel for WB Stream.

## See also

- [Bond](bond.md)
- [All Hiddify features](../index.md)
