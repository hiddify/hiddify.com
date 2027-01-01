---
weight: 60
---

# App considerations

What hiddify-app and hiddify-core need to change or know because of the v5 work in
hiddify-sing-box. Each item says what changed in the core, and what the app or hiddify-core should
do about it. Items marked **Required** break or misbehave until they are handled.

## Tor

- **Tor starts in the background.** The service starts without waiting for the `tor` program, and Tor failing (no such program, an option it refuses) no longer fails the start: the outbound's status is `connecting` or `reconnecting` until Tor is connected to its network, with the reason of the last failure, then `ready`; `failed` only for an option Tor refuses. hiddify-core and the app should read it there. See the [fix](bugfix/v5.md).

## DNS

- **`last_resort` of a DNS group.** hiddify-core puts the system resolver there, at the end of the direct group: it is asked after
  every other server, and its answers are asked for again after 5 minutes, in the background. Nothing to do in the app. See [DNS group](features/dns/dns-group.md).
- **A DNS tunnel in the profile (hiddify-app#3136).** A Soar server reaches only ports 80 and 443 by default, and such a tunnel is too
  slow to try several servers. With one in the profile (`C.IsDNSTunnel`) hiddify-core puts the DoH servers of the remote group right
  behind the user's own server. Nothing to do in the app. See [DNS group](features/dns/dns-group.md).

## DNS tunnels

- **The smart pool is on by default for DNSTT and MasterDNS too.** Links: `smart_pool=0` turns it off (ray2sing writes the block with the pool off), and a masterdns link takes `name_encoding=base32`, for lines that filter names with digits; the server has to be ours. See [MasterDNS](features/protocols/masterdns.md) and [DNSTT](features/protocols/dnstt.md).

## OpenConnect

- **Required: a fork of sing-openconnect (hiddify-app#3175).** `replace/sing-openconnect` (fork `github.com/hiddify/sing-openconnect`,
  branch `hiddify`) sends the camouflage secret of an ocserv. hiddify-core's and ray2sing's `go.mod` need
  `replace github.com/sagernet/sing-openconnect => ./hiddify-sing-box/replace/sing-openconnect` (`../` in ray2sing), or the core does not compile.
- **`camouflage_secret`** is a sensitive field: an app before it cannot open a protected profile that has it, and asks to be updated. Links
  have it as `secret=`, and `base_mtu` as `bmtu=`. See [OpenConnect](features/protocols/openconnect.md).
- **It says why it cannot sign in (hiddify-app#3102).** `openconnect` reports `StatusError` in the words of the OpenVPN client, so the app's
  prompt works for it: `authentication failed: ...` asks for the user name and password, `authentication failed: dynamic challenge
  required: ...` is something they do not answer (show it). `peer-fingerprint AB:CD:...` is the SHA-256 of the **public key** here, unlike
  OpenVPN and SSTP: the app must label it so, and pins it as `tls.peer_fingerprint: "sha256:<hex>"`. See
  [OpenConnect](features/protocols/openconnect.md).
- **A one-time code can be answered (hiddify-app#3119).** `adapter.PendingAuthChallenge(outbound)` is the form the server waits with, also
  for a lazy endpoint and for OpenVPN; `adapter.SubscribeAuthChallenge` tells when it changes; `adapter.HoldAuthEndpoint` gives the
  endpoint to answer with `CompleteAuthChallenge`. hiddify-core sends it to the app as `OutboundInfo.auth_challenge`, answered by the
  `AnswerAuthChallenge` RPC; a VPN that the proxy in use goes through is in `OutboundGroupList.detours` of the main list. While the error is a refused user name and password, ask for those instead.
- A challenge with a `Browser` (single sign-on) is a page to show the user: `AuthChallenge.browser`, answered with `AuthBrowserResult`. The page
  must not go into the VPN that waits for it: load it through the HTTP proxy of the `SignInProxy` RPC, open while the call is.

## Clock

- **`ntp.background` (hiddify-app#3013).** The time server is asked after the start, and the correction is kept in the cache file. hiddify-core sets it with `ntp.fallback_servers`. A new correction needs no reload or restart: the outbounds are tested again. The app has nothing to do. See [Background clock](features/background-clock.md).

## TLS fragment

- **`tls_fragment` method `sni` and the finalmask `sni-fragment` (hiddify-core#304).** The ClientHello is cut only up to the end of
  the server name, with at most `max_delay` ms of pauses together. hiddify-core sends it for `fragment-packets: "sni"`, with
  `fragment-max-delay` (ms, 0 is 150), and leaves the user's fragment out for a proxy whose link has the mask. The app can offer
  `sni` in its fragment packets setting; it does not yet. See [TLS fragment](features/tls-fragment.md).

## UDP noise

- **finalmask `noise` with `gen` and `count` (hiddify-core#317).** They make the start of a UDP flow look like a call or QUIC, as in GFW-knocker's
  Xray-core. ray2sing writes the mask for `wnoise=rtp` and `wnoise=srtp` of a `wireguard://` link. The app needs no change.
  See [finalmask](features/transports/finalmask.md).
- **WireGuard `port_rotation` (hiddify-core#317).** Off unless a link has `wrotation=` or an imported Xray config sets it. The app needs no
  change. See [WireGuard](features/protocols/wireguard-hiddify.md).

## SNI spoof

- **finalmask `ghost` and `tcp-reset` (hiddify-core#316).** GFW-knocker's `tlsSettings.sniSpoof` and `sockopt.tcpReset` of an Xray config are
  these masks (hiddify-core writes them into the link's `fm=`). `ghost` needs the ClientHello in one piece, so hiddify-core leaves its TLS
  fragment out of such a proxy. With `tcp-reset` a connection takes one to four seconds to open, so a test that opens one is slow and may time out.
  On Windows `tcp-reset` needs the user to install
  Npcap; the app can say so. See [finalmask](features/transports/finalmask.md).

- **finalmask `decoy222`.** patterniha's `dialMode=Decoy222.<mode>` of a link is this mask (ray2sing writes it). It needs the
  ClientHello in one piece, so hiddify-core leaves the user's TLS fragment out for such a proxy. The app has nothing to do.
  See [finalmask](features/transports/finalmask.md).

- **fake-ttl spoof method (hiddify-core#257).** `tls.spoof_method` (and the route option `tls_spoof_method`) takes `fake-ttl`: the fake ClientHello is sent with a small TTL (`tls.spoof_ttl` / `tls_spoof_ttl`, default 8) and the kernel retransmits the real bytes in its place. It needs no root, but only Linux and Android have it: `tlsspoof.MethodSupported(method)` says whether this system can send a method, and `tlsspoof.MethodNeedsPrivilege(method)` whether it needs administrator/root rights. hiddify-core should offer the spoof on Android with `fake-ttl`, and ask for admin rights only for the other methods. `spoof_ttl` with another method fails the config. The finalmask TCP mask `fake-ttl` does the same on any TCP outbound. See [SNI spoof without root](features/sni-spoof-fake-ttl.md).

## Build

- **sing-box v1.15.0-beta.6.** Merged with v1.15.0-beta.4 as the merge base. What hiddify-core and the app must change:
  - **Required:** WireGuard and Tailscale are sing-box's own modules now, `sing-wireguard` and `sing-tailscale`. `replace/wireguard-go`
    and `replace/tailscale` are gone; the forks `replace/sing-wireguard` and `replace/sing-tailscale` (`github.com/hiddify/`, branch `main`)
    are new. The first holds the noise options: `github.com/sagernet/wireguard-go/hiddify` is `github.com/sagernet/sing-wireguard/hiddify`. In the `go.mod` of hiddify-core and
    ray2sing, `replace` lines for `sing-wireguard` and `sing-tailscale` take the place of the two old ones. The `sing-tailscale` fork has no
    change of its own yet.
  - **Required:** outbound references are `option.OutboundReference`, not strings: `detour`, `final`, a rule's `outbound`,
    `download_detour`, and `outbounds` and `default` of a selector or URL test. In JSON a plain tag is written and read as before.
    `option.OutboundReferences(tags...)` and `option.OutboundTags(references)` convert lists. Code that renames a tag should set only `.Tag`:
    the rest are the parameters of the reference.
  - A config with a reference that has parameters (a WireGuard `peer`, a Tailscale `exit_node`) is not hot reloaded:
    `HotReload` says so, and the core has to be started again.
  - `capsule_include_context_id` of `masque-client` is `disable_capsule_context_id` now, with the opposite meaning. The old name is still
    read. With `"protocol": "cf-connect-ip"` (WARP) the context ID is left out by default: WARP over HTTP/2 carries nothing with it. The
    `warp` endpoint and the `masque` outbound do this by themselves and have no such option.
  - Tailcat's `derp_servers` objects with `host`, `ipv4`, `ipv6`, `derp_port` and `cert_name` are still read, next to the new `server` and `tls`
    fields.
  - The `ts_omit_*` build tags have no effect any more.
  - The core can report goroutines that stay after a stop (libbox `NewLeakReporter`), in `crash_reports` as `leak.txt`. Like the
    other reports it has no configuration in it.
- **Submodules.** The core now uses six forks under `replace/`, each a git submodule on its own
  branch: `sing-wireguard` (main), `sing-tun` (dev), `gvisor` (go), `amneziawg-go` (v5), `sing-mux`
  (v5), plus the existing ones. `go.mod` and `test/go.mod` point at them with `replace`.
  **Required:** hiddify-core and every CI or gomobile build must check out submodules recursively
  (`git submodule update --init --recursive`), or the build fails on missing modules.
- **MasterDnsVPN fork.** `replace/MasterDnsVPN` (module `masterdnsvpn-go`, fork
  `github.com/hiddify/MasterDnsVPN`, branch `hiddify`) is the client of the `masterdns` outbound,
  with a library API in `lib/`. **Required:** hiddify-core's `go.mod` (and ray2sing's) need
  `replace masterdnsvpn-go => ./hiddify-sing-box/replace/MasterDnsVPN`, like the other
  `replace/` forks. No build tag.
- **sing-openvpn fork.** `replace/sing-openvpn` (module `github.com/sagernet/sing-openvpn`, fork
  `github.com/hiddify/sing-openvpn`, branch `main`) tells the `openvpn-server` endpoint which user
  owns each tunnel address, for per-user stats and `auth_user` rules. **Required:** hiddify-core's
  `go.mod` needs `replace github.com/sagernet/sing-openvpn => ./hiddify-sing-box/replace/sing-openvpn`,
  like the other forks. An OpenVPN server's client is counted as its auth-user-pass user name (upstream's `AuthenticatedUsername`;
  the certificate common name fallback of earlier Hiddify builds is gone); a panel that gives users one shared client certificate sets
  `duplicate_cn`, or each new client replaces another's session.
- **sing-sstp fork.** `replace/sing-sstp` (module `github.com/sagernet/sing-sstp`, fork
  `github.com/hiddify/sing-sstp`, branch `hiddify`) adds the custom `path` and the server without TLS.
  **Required:** hiddify-core's `go.mod` needs
  `replace github.com/sagernet/sing-sstp => ./hiddify-sing-box/replace/sing-sstp`, and ray2sing's
  `replace github.com/sagernet/sing-sstp => ../hiddify-sing-box/replace/sing-sstp`, in the same change
  that takes this version. Without it a build with `with_sstp` stops with
  `unknown field Path in struct literal of type "github.com/sagernet/sing-sstp".ClientOptions`.
- **OpenVPN client status and untrusted certificates.** An `openvpn-client` endpoint whose client
  gave up (refused credentials with `auth-retry none`, an untrusted server certificate) now has the
  failed status and its error as the status error; hiddify-core shows it as the proxy's `error`.
  An untrusted certificate's error ends with `peer-fingerprint AB:CD:…` (SHA-256 of the leaf, upper
  case, colons): the app may offer to trust it by setting `tls.peer_fingerprint` to it (64
  lowercase hex digits) and removing `tls.certificate`, as OpenVPN 2.6 pins a server with
  `peer-fingerprint` in place of `--ca`. "peer fingerprint mismatch" in the error means a pinned
  certificate changed.
- **OpenVPN refused logins.** `auth_refused_grace` of `openvpn-client` (default 150 s, negative turns it off): a refusal
  of credentials that had a session in this process less than that ago is retried instead of final, as the server may
  still count that session. hiddify-core sets `explicit_exit_notify` to 1, so the server drops the old one at once.
- **Build tags.** `with_masque` is now in the core Makefile and in hiddify-core's Makefile
  (hiddify-core commit `6bea470`). Four new features are behind tags that are **off** by default:
  `with_kcp` (mKCP), `with_sudoku` (Sudoku), `with_bond` (Bond) and `with_call` (call tunnel). A
  config using one of them fails with "… is not included in this build" unless the tag is set.
  Decide per platform whether to ship them; `with_call` pulls in a large WebRTC stack. rmux needs
  no tag.
- **XDRIVE and the default tags.** The core Makefile's default tags meant to include
  `with_sudoku`, `with_call`, `with_bond` and `with_kcp` but joined them with `/`, so none of the
  four was built; they are now separated by commas, and `with_xdrive` (the XDRIVE transport) is
  added. hiddify-core's `PROTOCOL_TAGS` has `with_xdrive` too. A profile with
  `"transport": {"type": "xdrive"}` fails with "XDRIVE is not included in this build" without it.
- **Go 1.27 required.** Xray-core v26.10.31, which finalmask and XDRIVE use, needs Go 1.27, so
  `go.mod` and `test/go.mod` now say `go 1.27`. Every CI and gomobile build must use Go 1.27.3 or
  newer. (Binaries with Psiphon crashed at start when built with Go 1.27; fixed in `bb18926a9`.)
- **uTLS fork.** `github.com/metacubex/utls` is replaced by `github.com/Leadaxe/utls-lx` in
  `go.mod` and `test/go.mod`. The `firefox` fingerprint is now Firefox 148 and `safari` is
  Safari 26.3; `chrome` (and Xray's `hellochrome_auto`) is Chrome 155, as Xray from v26.11.9,
  which TSPU does not target yet. Nothing to change in configs.
- **Hysteria2 obfs `webrtc`.** A profile may have `"obfs": {"type": "webrtc"}` now, from a link (`obfs=webrtc`), a Clash config or sing-box JSON. Nothing to
  set in the app. See [Hysteria2 as a WebRTC call](features/protocols/hysteria2-webrtc.md).
- **Xray-core v26.12.31.** finalmask and XDRIVE now use Xray v26.12.31 (`b1ed35bdafa1`), with libxray v1.261231.0 in
  hiddify-core. The `replace` for `github.com/xtls/xray-core` in hiddify-core has to name the same commit of `hiddify/xray-core` as this
  module. New: the finalmask `tsudoku`; XDRIVE's `endpoint`, service `db` and `s3.prefix`. Xray took `sudoku` out, this fork keeps it.
  Old XDRIVE configs mean the same as before.
- **XHTTP looks like Firefox or Safari over HTTP/2 when the uTLS fingerprint is theirs.** With nothing to set. A `User-Agent` in `headers`
  is kept.
- **Xray-core v26.12.22.** finalmask, KCP and XDRIVE now use Xray v26.12.22 (`cb0b20ee851d`), with
  libxray v1.261222.0 in hiddify-core. New masks: `turn` and `proxy-protocol`.
- **XHTTP looks like Chrome over HTTP/2.** Always, with nothing to set. Without a `User-Agent` in
  `headers`, requests carry all headers of a Chrome `fetch()`. New option `h2_params` (Xray's
  `h2Params`), which ray2sing reads from a link's `extra`. A window of 6 MB for each stream, as Chrome's,
  makes one download faster, and takes up to half more memory than the 4 MB before when apps read
  slowly; not on iOS, where the windows follow what is read.
- **XDRIVE runs Mux.Cool.** Always, with nothing to set; a VLESS outbound with `flow` over `xdrive` is
  now a configuration error. Over Google Drive a client and a server from before and after this
  update do not find each other: update both.
- **Xray-core v26.11.9.** finalmask, KCP and XDRIVE used Xray v26.11.9 (`676eaf66f8f0`).
  hiddify-core must move `github.com/xtls/libxray` to a release built on the same Xray commit, or
  `./v2/...` stops compiling.
- **Tailscale.** hiddify-core builds with `with_tailscale` again, with upstream's `ts_omit_*`
  tags (hiddify-app#2839), after `573719dd5` had left it out. hiddify-core routes the tailnet to the
  endpoint instead of offering it as a proxy, unless it has an `exit_node`.

- **sing-box v1.15.0-beta.1.** The fork is now on upstream v1.15.0-beta.1, merged (not rebased)
  with alpha.16 as the merge base, since upstream rewrote its history after alpha.16. `sing`,
  `sing-tun`, `sing-openvpn` and `tailscale` under `replace/` merged their new upstream pins on
  `-beta1` branches (`v5-beta1`, `dev-beta1`, `main-beta1`, `dev-beta1`); `sing-mux`, `sing-vmess`,
  `wireguard-go`, `quic-go` and `gvisor` kept theirs. What hiddify-core and the app must change:
  - **Required:** `libbox.PlatformInterface` has a new method, `UnderAppStore() bool`
    (sing-box refuses a TUN `loopback_address` when it is true). hiddify-core's
    `MobilePlatformInterface` passes it on, and the app's Android `PlatformInterfaceWrapper`
    and the iOS and macOS `ExtensionPlatformInterface` implement it, together with the new core
    library.
  - Process lookup has levels now (`process.FindLevel`): owner rules (`package_name`, `user`)
    no longer read the process paths. On desktop Linux they still do, since a Flatpak app id,
    matched as a package name, comes from them (`hNeedProcessPaths`).
  - The HTTP/2 clients (V2Ray HTTP, gRPC lite, HTTP proxy) use net/http's HTTP/2 now and do the
    TLS handshake when they dial: a client and a server with no common ALPN fail at dial.
  - UoT writes its header in front of the payload: a packet writer must leave the front headroom
    the connection asks for (`N.CalculateFrontHeadroom`), as `bufio.CopyPacket` does.
  - New upstream module `github.com/sagernet/sing-ikev2`.

- **sing-box v1.15.0-alpha.16.** The fork is now on upstream v1.15.0-alpha.16, and the forks
  under `replace/` on the matching upstream pins (`sing`, `sing-tun`, `sing-mux`, `sing-vmess`,
  `wireguard-go`, `quic-go` and `tailscale` on new `-alpha16` branches). What hiddify-core must
  change:
  - **Required:** sing-tun removed `tun.Options.AutoRedirectTProxyMark` and
    `DefaultAutoRedirectTProxyMark`; the TPROXY mark is now worked out from the auto_redirect input,
    output and reset marks. hiddify-core's `v2/hcore/leftovers.go` records those three marks
    (`input_mark`, `output_mark`, `reset_mark`) instead of `tproxy_mark`.
  - `adapter.Referrer.References()` returns `(outbounds, dnsServers)`, and an endpoint must have
    `IsEndpoint()` (embed `endpoint.Adapter`).
  - **Required:** `github.com/xchacha20-poly1305/sing-trusttunnel` is a fork now,
    `replace/sing-trusttunnel` (branch `hiddify`, on upstream `3bafeabed757`, which follows
    sing-quic's new API). Upstream moved the credentials to `Authorization` and 5.9.x servers
    refuse that; the fork sends `Proxy-Authorization` again. hiddify-core needs
    `replace github.com/xchacha20-poly1305/sing-trusttunnel => ./hiddify-sing-box/replace/sing-trusttunnel`.
  - The ECH config of an outbound is looked up through the direct resolver first: its
    `domain_resolver`, else `route.default_domain_resolver` (upstream: a lookup by the DNS rules
    could wait on the proxy that needs it). When that fails or answers without an ECH config, it
    is asked of the DNS final server (hiddify-core's remote DNS). Still never from the DNS cache,
    and kept at most 10 minutes.

## Configuration the app generates

- **Required — WARP by id and auth_token.** A `warp` profile given by `id` and `auth_token` now
  needs `private_key` (the device's own key); without it the endpoint fails at start. Before, it
  started without a key and never worked.
- **An incomplete WARP profile is left out.** A `warp` endpoint whose own WireGuard profile
  (`private_key`, `interface`, `peers`) cannot run a tunnel still loads. Such a profile has no
  private key, no peer, no peer public key, no tunnel address, or no peer address and port (from
  the profile or from `server` and `server_port`). The endpoint logs a warning that says what is
  missing ("WARP: the profile in the config is incomplete and is not used (…)"), does not use
  the profile, and goes on as a `warp` endpoint without one: it takes a saved device from the
  pool, or registers a new one. The key written in such a profile is then not the one in use.
  Nothing is required of hiddify-core. Where it can tell that a profile it builds is incomplete
  (a WireGuard config to WARP without `address`), leaving the profile out gives the same result
  without the warning.
- **Required — AmneziaWG on a wireguard endpoint.** A `wireguard` endpoint with an `awg` block now
  fails to load ("use type awg"); before, the block was ignored and the connection was plain
  WireGuard. Generate `"type": "awg"` for AmneziaWG, or a `warp` endpoint with an `awg` block.
- **Required — sdns stamps.** The `sdns` server accepts only DNSCrypt stamps, and now refuses a
  DoH, DoT or plain stamp when the config loads. Convert those stamps to `https`, `tls` or `udp`
  servers.
- **SSH and UDP.** The SSH outbound offers UDP only with `udp_over_tcp`; without it, UDP goes to
  another outbound. Set `udp_over_tcp` if UDP should go through SSH. On the SSH inbound,
  `host_key_algorithms` and `network` now take effect.
- **XHTTP mode.** An empty or `auto` mode now behaves as Xray's client: `stream-one` over REALITY,
  `stream-up` over REALITY with a separate `download`, `packet-up` otherwise. Before, the client
  always used `packet-up`, and an empty mode was an error. Configs that relied on `packet-up` over
  REALITY should set it explicitly.
- **tls_fragment in the tls block.** The core now moves a `tls_fragment` written inside an
  outbound's `tls` block to the dialer (unless the dialer has its own). hiddify-core's config
  patching that does the same can stay or be removed.
- **REALITY and ML-DSA-65.** Outbounds have `tls.reality.mldsa65_verify` (`pqv` in Xray's links), inbounds
  `tls.reality.mldsa65_seed`. A server's page can say that the camouflage site needs certificates of more
  than 3500 bytes then.
- **REALITY and fragmentation.** `tls.fragment` and `tls.record_fragment` now work with REALITY.
  hiddify-core skips fragmentation for REALITY nodes; that skip can be removed. The new
  `tls.reality.key_share` (`""`, `hybrid`, `classical`) is available; `classical` is refused by
  Xray 26.9.8 and newer servers. `auto` tests classical once per server when hybrid handshakes
  get no answer, and keeps the result across subscription updates and (with the cache file)
  restarts. An unset `key_share` is `auto` until 2027-03-15 and `hybrid` from then on (the sunset
  change `reality_classical_key_share`, below); links can still carry `keyshare=`. The first two
  connections to a server on a network that drops the large ClientHello still fail, so a URL test
  or retry helps the test happen before the user notices.
- **Sunset changes.** `adapter.SunsetWarnings(box.Outbound(), tag, now)` lists the
  [sunset changes](features/sunset.md) an outbound takes now whose warning has started (id,
  `WarnFrom`, `RemoveAt`). hiddify-core sends them in `OutboundInfo.needs_upgrade`; the app warns
  that the proxy's server needs an update, words each known id, and shows any other id with a
  generic text and its `RemoveAt`.
- **TLS tricks.** `tls.tls_tricks` (mixed-case SNI, padding extension) now works for uTLS clients;
  padding with a `random` fingerprint is a config error.
- **Balancer.** `delay_acceptable_ratio` now defaults to 2 when unset or 0 (the app sends 2
  already). With `interrupt_exist_connections`, the hashing strategies interrupt only when the
  set of usable members changes, not on every test round.
- **Balancer connections are stable.** `lowest-delay` now honours `tolerance` (50 ms when unset;
  hiddify-core sends 20, with `tolerance_ratio` 0.3, so the rule is mostly relative) and
  `tolerance_ratio` (a tenth of the selected member's delay when unset),
  and keeps its member until one is faster by more than the larger of the two or it fails a
  test. Connections are closed only for a member that died (its own connections) and once, 30
  seconds after start, for the members the first tests left out. A faster member takes new
  connections only, so `interrupt_exist_connections: true` no longer cuts calls or downloads on
  every test round. The balancer starts from the cached results, and the first cycle tests the
  cached fastest member first.
- **Balancer `failover_delay`.** A connection its member did not open within it, or failed to, is
  opened through the best other member too. Off when unset; hiddify-core sends 4 s, for up to 3
  members (`failover_members`), and a member that failed 5 connections in a row that others carried
  (`failover_invalid_after`) is tested in the background with the sites that failed, and left for 10 minutes only if that test fails; its ping still shows as measured. A member
  that lost 5 of its last 20 connections now and then is left for 10 minutes too, though its ping answers. In the automatic modes
  hiddify-core keeps at least 3 proxies in use, also with a `keep-top` of 1 or 2. With
  `site_failures` (hiddify-core: 2), a site that keeps failing through its member goes through another one
  for `site_retry_after`. Nothing to change in the app.
- **Balancer `pool` strategy.** `strategy: "pool"` with `pool` and `sticky_hash` gives a fixed
  set of slots with sticky keys that do not move when another member dies (lx's `round_robin`).
  `tolerance` and `tolerance_ratio` let a faster member outside take a slot, as for lowest-delay;
  unset, the first working members keep their slots, so hiddify-core sends them to the
  lowest-delay group only. `sticky_hash` is `sticky-sessions`' key too.
- **URL test failover.** A failover member that is more than 2 times slower than the fastest
  other one, twice in a row, is now left for one more than 1.5 times faster.
- **A tapped or selected proxy answers at once.** The outbound a group's selection leads to is
  tested before the first cycle and again when the selection moves; a test asked for runs at
  once beside the cycle, one attempt with marks (`experimental.monitoring.on_demand_timeouts`,
  2 s, 4 s, 10 s by default): with no answer, the app sees the proxy as being tested at 2 s
  (`url_test_delay` 0, the untested look) and again at 4 s, then the answer,
  however late; 10 s is the deadline. Both notices come marked `Tentative` in
  `OutboundsHistory("")`: the test still runs, so hiddify-core's connection state treats them as
  pending (WAITING), not as a failed proxy. A proxy is pinged
  once, a failed attempt is not tried again. A tap while the proxy is being tested joins that test instead of a second
  ping, and a selection measured in the last 30 s (`retest_gap`) is not tested again. A ping cached from the
  previous run decides nothing and is not shown: it orders the members until the real pings
  arrive, and the app's proxy list sorts by `sort_delay`, which carries it, while
  `url_test_delay` stays 0 for it. hiddify-core sets the
  lowest-delay groups' `tolerance` to 20 ms and `tolerance_ratio` to 0.3: an absolute 100 ms
  kept a 59 ms member over a 25 ms one. The `MONITORING` and `LOWEST` log lines say why each
  test ran and what the group decided. hiddify-core keeps a profile's proxy tags stable across
  its updates (an unchanged proxy keeps the tag it had, whatever its new position in the list),
  so a hot reload after a subscription update keeps the unchanged proxies and their pings and
  tests only what changed; keep top keeps its pick while every kept proxy is unchanged and none
  timed out. A proxy that worked in this run skips the first mark: it keeps its ping
  through a slow answer rather than flicker to unavailable after one second. A proxy with only
  the previous run's ping that misses the first mark may lose new connections to another, but a
  balancer closes its open connections only when its test ends failed. The delay is
  published before the IP
  lookup, so the IP arrives after the ping. Nothing to set; the core's defaults are these.
- **The OOM killer in an iOS network extension.** A core that builds its own service (not the
  command server) passes `libbox.OOMKillerOptions()` into `daemon.ServiceOptions`, registers one
  `oomkiller.NewRecorder(libbox.OOMRecorderOptionsFor(...))` per process in each start's context,
  and calls `libbox.PromoteOOMDraft()` after Setup; hiddify-core does this on iOS, with
  `OomKillerEnabled` and the app's version in `SetupOptions`. `SetMemoryLimit` then keeps the OOM
  killer's limit (40 MB of 50). `oom_reports/` go in the diagnostics zip. In low-memory builds
  (iOS) a busy relayed connection no longer switches to batches of 64 KB buffers, and an idle one
  holds none. The OOM killer looks at the memory every 10 s while there is enough, and at once when dynbuf, which
  reads it while data moves, or a warning of iOS finds it nearly full. From 40 MB on it looks ten times a second while the
  memory grows and twice a second while it does not. The Go runtime always has 2 MB of room for garbage there, so the
  process may hold up to 47.5 MB.
- **HTTP/2 receive windows on iOS and on devices with up to 512 MB of memory (routers, containers).** They
  follow what is read and the OOM killer's memory pressure (`hiddify/h2window`), also gRPC's. Nothing to set.
- **Paused downloads are closed when they hold up the others.** On iOS and on devices with up to 512 MB, the windows of
  QUIC protocols, yamux and WireGuard follow what is read too. A stream nobody reads is closed after 1 s when the memory is
  short, or 5 s when it only holds up the others (smux: on every device). The app sees a closed connection, and players
  open a new one. Nothing to set.
- **Uploads over QUIC follow the memory.** On the same devices, what a QUIC client sent and the server did not acknowledge yet has a
  window in dynbuf (`hiddify/quicsend`): from 512 KB, twice as large as long as that makes the upload faster, up to 8 MB. So a
  Hysteria2 `up_mbps` far above what the line takes no longer fills the memory. ShadowQUIC, Naive and Psiphon have a QUIC of
  their own and are not changed. Nothing to set.
- **Buffers follow the free memory.** Buffers that use [dynbuf](https://github.com/hiddify/dynbuf) start at 256 KB, or at 64 KB when many
  share the memory, double while they hold a connection back, are halved on a slow network, and share half of the
  memory that is free (64 MB at most). When they pass that by a quarter, all are halved; with almost none free
  (5 MB, or a tenth of the process's limit when that is less) all go back to 64 KB. With an `oom-killer` service
  that has a `memory_limit`, that limit counts, or Go's own when it is lower, without the garbage; up to a third of
  it is theirs while the rest leaves enough. Without one, the free memory of the system or container does. Nothing
  to set; a new buffer needs only `dynbuf.Shared.NewSize`.
- **Stalled connections under memory pressure.** In low-memory builds the OOM killer closes the
  connections whose app takes nothing (a paused video) before it resets the network. The
  `oom-killer` service option `stalled_timeout` (10s) says after how long; negative turns it off.
- **A new log level is hot reloaded.** A config that changes only `log.level` now hot reloads
  (`HotReloadResult.LogLevel`): Report a problem's verbose level, its end, or a level picked on
  the logs page no longer restart the core and the VPN. The rest of `log` (output, timestamp,
  disabled) still needs a restart.
- **Users are hot reloaded without cutting the others.** A config that changes only the `users` of an
  inbound or of an `openvpn-server`, or the `peers` of a `wireguard` or `awg` server, keeps it running
  (`HotReloadResult.Users`; before, it was in `Inbounds.Replaced` or `Outbounds.Replaced`). For
  a server: send the whole config again with `HotReload`, or `SIGHUP` to `srun`, and set
  `experimental.v2ray_api.stats.all_users`, as a changed `stats.users` still needs a restart. Which
  protocols can and which are replaced: [Live users](features/live-users.md). Clients need
  nothing.
- **Log lines with their level, at every level.** A `daemon.PlatformHandler` that also has
  `WriteMessage(level log.Level, message string)` (`daemon.LevelMessageWriter`) gets every line
  of the log, at every level and outside debug mode too, with its level; a handler without it
  gets them as before, only in debug mode through `WriteDebugMessage`. The handler filters them by
  level itself. A line logged with `log.ContextWithoutPlatformWriters(ctx)` goes to the file and
  the console but not to the platform: for the platform's own lines, which it already shows.
  hiddify-core sends these lines to the app as `LogType.SINGBOX` (hiddify-app#2732).
- **Log rotation.** `log.output_max_size` (with `output_keep`, 3 by default) gives each run its own
  file and keeps the earlier ones zipped beside it, `box-<UTC time>.zip`, all together under that
  size. Without it the file grows without end, as upstream: hiddify-core sets it, and reads the zips
  for a diagnostics report. See [Log rotation](features/log-rotation.md).
- **Crash reports take less.** A crash's `go.log` is kept up to 2 MB, from its beginning (the cause
  comes first, then every goroutine), and each kind of report up to 10 MB in all, not 64.
- **The monitoring's interval, idle timeout and jitter measuring are hot reloaded.** A config
  that changes `experimental.monitoring.interval`, `idle_timeout` or `measure_jitter` hot reloads
  (`HotReloadResult.MonitoringSchedule`), set on the running monitoring
  (`OutboundMonitoring.SetSchedule`): switching the auto select goal (fastest to gaming sets a
  1-minute interval and jitter) no longer restarts the core and drops its connections
  (hiddify-app #2522). Turning jitter on tests every outbound again at once. The other monitoring
  options still need a restart, but for `transfer_check`, hot reloaded the same way.
- **The transfer check is a monitoring option, off unless sent.** `experimental.monitoring.
  transfer_check` with `endpoints` and `upload_bytes`, `download_bytes` or both makes the fastest
  members of each group carry them after each cycle (the sizes have no default: 0 skips that
  direction, both 0 is off); a balancer then ranks a member that failed behind the others, once
  one member passed. It costs data on every cycle, so an app should offer it as the user's
  choice. The result is in `URLTestHistory.Transfer` and its time in `TransferAt` (not saved, not in the
  clash API); hiddify-core sends both to the app in `OutboundInfo.transfer_check`.
- **Ranking by transfer speed.** With the transfer check's `concurrency: 1` and a balancer's
  `transfer_weight`, the member that moves the check's sizes fastest is chosen; the time is in
  `URLTestHistory.TransferTime` (ms, not saved). The sizes must be large enough to measure (about
  512 KiB down), which costs that much data per candidate per cycle (hiddify-app #2939). With `rest` the check leaves
  the line to the user between two of them; hiddify-core sends `2` for its speed goal, nothing to change in the app
  (hiddify-app #3178).
- **The failure check is a monitoring option, off unless sent.** `experimental.monitoring.
  failure_check` (`failures`, `window`, `min_interval`; 5, 30s, 30s when 0) makes the router
  report how every connection through an outbound went to the monitoring (`adapter.DialObserver`):
  answered at the destination's first byte, failed when it did not open or was closed before any
  answer while the app waited. An outbound whose last test answered and whose connections to that
  many different hosts, each answered before through some outbound, fail within the window is
  tested in the background, at least `retest_gap` (30 s) after its last test (it keeps its last result and its connections): the URL test,
  then a TLS handshake to a few of the sites that failed (a ping alone passes a server that closes
  every connection unanswered, hiddify-app #2991). It is marked failed only when that test fails,
  so the groups leave a dead server in seconds. The proxy list shows the reason as its error.
  hiddify-core sends it on every build. Hot reloaded like `transfer_check`.
  Sites that never answered are tried through up to three other outbounds too, but only those the route
  rules allow the site: the outbound it was routed to, or what that group can select. Nothing to do in the app.
  `disable_comparison: true` turns the comparison off, for names that not even the other members of the
  group may see; an outbound that answers its ping and never carried a site is then not
  found. It covers the failure check only: the test URLs still go through every outbound.
  hiddify-core builds the `monitoring` options itself and does not take this one from a profile, so
  in the app it has no effect until hiddify-core sends it.
- **IPv6 for the apps is off by default, and verified per proxy when on.** hiddify-core answers
  the apps with `ipv4_only` DNS rules and rejects every IPv6 destination before the sniff rule
  (so before the handshake) unless the IPv6 mode turns IPv6 on; the app's routing page says why
  (most exits have no IPv6, and a connection the proxy cannot carry dies after it opened, which
  browsers never retry). When on, the core sets `verify_ipv6` (each proxy's URL test is followed
  once per run by the same URL over IPv6, cached per proxy), `route.ipv6_fallback` (an IPv6
  connection through a proxy not known yet is carried over IPv4 inside the connection and
  teaches the proxy's IPv6), `ipv6_by_outbound` on the DNS rules answering the apps and an
  `ipv6_unavailable_via` reject rule (`no_drop`) on the main selector; the DNS rule is
  fail-open, the reject is not: it refuses IPv6 until the proxy is known to carry it
  (hiddify-app #2861), so an IPv6-only destination waits for the proxy's verification; the
  reject refuses only IPv6 the route rules send through the selector, so direct rules keep the
  device's native IPv6 (hiddify-app #2641). A subscription turns
  IPv6 on for its profile with an `ipv6-mode: prefer_ipv4` header (the app's override list), and
  a share link declares its proxy with `ipv6=1` or `ipv6=0` (ray2sing, `ipv6_declared`). No
  probe of a public address is made (`ipv6_probe` is retired): the verification uses the user's
  own test URL. See [IPv6 by outbound](features/dns/ipv6-by-outbound.md).
- **MasterDNS outbound.** `"type": "masterdns"` (display name `MasterDNS`) is a new outbound
  type for MasterDnsVPN servers: `domains`, `resolvers`, `encryption`, `key`, `mode` and tuning
  fields, see [MasterDNS](features/protocols/masterdns.md). TCP only; in `socks5` mode it needs
  no outbound behind it, in `tcp` mode the app chains a `socks` or `ssh` outbound with `detour`
  as for DNSTT. Its status is CONNECTING until the resolvers are tested and the session is open,
  which can take several seconds; the app should show that rather than an error. ray2sing reads
  `masterdns://` links, `slipnet://` links (SlipNet profiles for DNSTT, NoizDNS and VayDNS) as
  `dnstt` outbounds with a `socks` or `ssh` outbound in front, and `dnst://` links (the dnst URL
  spec, github.com/net2share/dnst-url-spec) for the dnstt, vaydns and masterdns transports.
- **Soar outbound.** `"type": "soar"` (display name `Soar`) is a new outbound type for Soar
  servers (`github.com/getlantern/soar`): `domain`, `public_key`, `resolvers` and tuning fields,
  see [Soar](features/protocols/soar.md). TCP only, no outbound behind it. The resolvers
  written go through its smart pool, on by default; `auto` or no resolvers runs Soar's own
  discovery. The session
  opens at the first connection, so the status is CONNECTING until then. ray2sing reads
  `soar://` links: WhiteDNS's profile link (base64url JSON, schema `whitedns.profile`) and a URL
  form. The JSON editor offers a `soar` template.
- **Links turn the masterdns smart pool on.** ray2sing gives a `masterdns://` or `dnst://`
  masterdns outbound `smart_pool` unless the link says `smart_pool=0` or lists an address range,
  and a link without resolvers gets `auto`. It also reads WhiteDNS's `masterdns://` profile link.
- **Shared resolver discovery.** `smart_pool.discovery` (`country`, `sample_ranges`, `want`,
  `concurrency`, `pace`) is the same block for `dnstt`, `masterdns` and `soar`: their `auto`
  starts with the candidates of Soar's discovery (device resolvers, the country's bundled list,
  global resolvers), then the built-in list. hiddify-core fills `discovery.country` from the
  app's region when it is empty. Links take `country`, `sample_ranges`, `discovery_want`,
  `discovery_concurrency` and `discovery_pace`.
- **Soar fork.** `replace/soar` (module `github.com/getlantern/soar`, to be forked as
  `github.com/hiddify/soar`, branch `hiddify`) adds `Discovery.List()`, so the pool takes Soar's
  discovery candidates from Soar's own code. hiddify-core's `go.mod` needs
  `replace github.com/getlantern/soar => ./hiddify-sing-box/replace/soar`, like the other forks.
- **Smart resolver pool, per outbound.** `dnstt`, `masterdns` and `soar` take `smart_pool`, `true` or an
  object (`load_balance`, `deadline`, `per_attempt`, `probe_interval`, `down_after`); the
  resolver list, scores, probe and pool of every DNS tunnel are one shared package,
  `common/dnspool`, and each outbound runs its own pool. With it, `auto`, DoT and DoH resolvers
  work for both tunnels. See [Smart resolver pool](features/dns/smart-dns-pool.md).
  **Required:** the `smart_dns_pool` service is removed; a config with it fails to load. Set
  `smart_pool` on the outbound instead.
- **New options worth exposing:**
  - DNS group: `mode` `stable` and `fastest`, `error_ttl`, `win_ttl`.
  - URL test: `urls` (more test URLs) and `mode: "failover"`.
  - WARP: `scanner` (endpoint scanner with per-network scores) with `search_noise` (it also
    looks for a noise preset that gets through, see the WARP page; for MASQUE it tries the TLS
    server name `www.speedtest.net` next to the configured one) and `noise_presets` (WireGuard
    and MASQUE preset names, such as `speedtest`, in one list);
    `noise.fake_packet.mode` `"quic"` and `"raw"`, `noise.fake_packet.packets` (AmneziaWG-style
    templates, for the "WG Mimic" DNS, QUIC and SIP configs); the `awg`
    block with AmneziaWG 3.x settings and the QUIC masquerade (`ip`, `id`, `ib`).
  - MASQUE: `vhttp` (`h3`, `h2`, `auto`), `server_name`, `scanner`, `mtu`, `unique_identifier`.
  - Psiphon: `scanner` (CDN edge scanner, on by default as the first hop) with `sets`.
  - Psiphon: `protocol_mode` (`auto`, `direct`, `cdn`, `inproxy`), `inproxy_personal_compartment_id`
    (personal Conduit) and `obfuscated_server_list_root_url`. `inproxy` works only as the first hop
    (the unblocker hop), not behind a detour (extra security); the app should not offer it there.
    An OSL root that is not Psiphon's makes the outbound a ModPsiphon.
  - Psiphon: `server_affinity_grace_period`, a longer head start for the server of the last tunnel, so
    the exit IP stays the same after a reconnect while that server answers (hiddify-app#2935). Zero
    keeps the tunnel core's 1s; hiddify-core sets it when the user asks for a stable exit IP.
  - AmneziaWG: 3.x settings (`header_protection_key`, `content_padding_addition`, the timers,
    `random_trailers`, `disable_cookies`), `s3`/`s4` and `h1`–`h4` ranges now work.
  - Multiplex: `protocol: "rmux"`.
  - New types (build-tagged): `mkcp` transport, `sudoku`, `bond`, `call`; new `fallback` group.
- **Juicity.** There is a `juicity` outbound and inbound ([Juicity](features/protocols/juicity.md)),
  under `with_quic`, with no new Go dependency.
  - hiddify-core (ray2sing) reads `juicity://` links into the outbound (`JuicitySingbox`). It
    writes `tls.insecure: true` for `allow_insecure=1` only when the link has no
    `pinned_certchain_sha256`, so a pinned proxy stays marked as secure (`InsecureReason` is "").
    `underlay=1` sets `underlay`.
  - The type's display name is `Juicity` (`C.ProxyDisplayName`). It is a QUIC protocol like
    `tuic` and `hysteria2` (UDP to the server, so no TLS fragment, no TCP options, no uTLS), and
    it can go where those two go: ECH, `detour`, the URL test, keep top.
  - `underlay` (UDP as datagrams beside QUIC) is off by default. It helps games and calls on a
    line that loses packets, but the datagrams do not look like QUIC, so a whitelisting filter
    blocks them while QUIC passes. The app can offer it as a per-profile switch and leave it off.
  - Multiplex (`multiplex` block) does not apply: Juicity already runs every connection as a
    stream of one QUIC connection.
- **ShadowQUIC.** There is a `shadowquic` outbound and inbound
  ([ShadowQUIC](features/protocols/shadowquic.md)), under `with_shadowquic`, in
  `transport/shadowquic` on metacubex/jls-quic-go (a second QUIC library in the binary).
  hiddify-core turns the tag on.
  - hiddify-core (ray2sing) reads `sq://` and `shadowquic://` links into the outbound
    (`ShadowQUICSingbox`).
  - The type's display name is `ShadowQUIC`. It is a QUIC protocol (UDP to the server, so no TLS
    fragment, no TCP options, no uTLS) with no `tls` block: the JLS handshake authenticates the
    server by the password, so `InsecureReason` is "". It can be lazy and go in keep top.
  - In datagram mode (the default of a JSON config, not of an `sq://` link) a UDP packet over about
    1200 bytes is dropped: ShadowQUIC does not fragment datagrams.
  - The app's config editor has no TLS section for it, and the fields to show are `username`,
    `password`, `server_name`, `alpn`, `udp_over_stream`, `zero_rtt_handshake`,
    `congestion_control`.
- **WARP mode.** A `warp` endpoint takes `mode`: `wg`, `awg`, `masque` or `auto`. `auto` races
  one handshake per tunnel and runs the fastest; it needs `with_masque` for the MASQUE leg. The app
  can offer `auto` as the default WARP choice. Its display type is `WARP · Auto` until it chose,
  then the chosen tunnel's.
- **WARP behind a detour.** Searching for a way in through a detour only measures the detour, so
  for every `warp` endpoint with a `detour` (the extra security hop, WARP in WARP) hiddify-core
  sets `rotate_ports: false`, turns the scanner off and gives an IPv6 WARP address as
  `fallback_address`: the endpoint tries the profile's IPv4 address, then that IPv6 one. It also
  turns off the scanner of a `masque` outbound with a `detour`. MTU discovery is on for every
  WireGuard and AmneziaWG tunnel; a config can turn it off with `"mtu_discovery": false`.
- **Psiphon uses a fork of the tunnel core, and scans CDN edges as the first hop.** The tunnel
  core is the `shirokhorshid` fork (CDN fronted protocols and its CDN fronting scan, synced with
  upstream Psiphon) with the udpgw UDP client and CDN set selection on top, kept on the `hiddify`
  branch of `github.com/hiddify/psiphon-tunnel-core`, pulled in with a
  `replace github.com/Psiphon-Labs/psiphon-tunnel-core => github.com/hiddify/psiphon-tunnel-core`
  line. hiddify-core needs the same `replace` line in its own `go.mod`: replace lines only apply
  in the main module, and without it the build uses the upstream core and the CDN options fail to
  load. A `psiphon` outbound with no `detour` and no `upstream_proxy_url` (the unblocker hop) runs
  the [scanner](features/protocols/psiphon.md) by default; behind a `detour` (the extra
  security hop) it does not, and tries the TCP protocols with tactics off, so the app sets
  nothing for either. `scanner.enabled` overrides both. Its scores are in the shared scan store
  (see below). The default `client_platform` is now `<system>_hiddify` and
  `establish_tunnel_timeout` 3 minutes. The outbound carries UDP (except QUIC) over the fork's
  udpgw client (`Controller.DialUDP`), which upstream Psiphon does not have: going back to the
  upstream core needs that client kept here.
- **ModPsiphon.** A `psiphon` outbound whose server list, list key, server-entry key or target
  server is not Psiphon's own (the defaults or the embedded `"hiddify"` config), as a
  `psiphon://` link with `remote_server_list_url` or `remote_server_list_signature_public_key`
  makes, has the display type `ModPsiphon` (sent as `OutboundInfo.type`) and keeps its files in
  `data/psiphon-mod/<id>/<tag>`. The app shows the type as it comes; it must not map it back to
  "Psiphon". See [ModPsiphon](features/protocols/psiphon.md#modpsiphon-servers-or-keys-that-are-not-psiphons-own).
- **Deep search: ask the user.** WARP (over WireGuard, AmneziaWG or MASQUE) and the unblocker's Psiphon
  implement `adapter.DeepSearcher`: when their search finds nothing within `search_timeout`
  (1 minute), `DeepSearchAvailable()` is true, and hiddify-core sends it as
  `OutboundInfo.deep_search_available`. The offer coming or going calls
  `adapter.DeepSearchChanged()`; hiddify-core listens with `adapter.SubscribeDeepSearch()` and
  sends the proxy list again at once, since the monitoring may not test again for minutes. The app asks the user (it may take hours and use a lot of
  battery and CPU) and calls the `StartDeepSearch` RPC with the tag. The search options
  (`search_timeout`, which is also the deep search setting: below zero a deep search from the
  start, above 3 minutes a deep one with that limit; `deep_concurrency`, `block_bits_ipv4`,
  `block_bits_ipv6`) are in the scanner objects of `warp` and `psiphon`; hiddify-core
  sets them on the unblocker hop only. Scans run 8 (WARP) or 16 (Psiphon) probes at once on
  phones and 32 or 48 on desktops, and at most 32 or 128 for the whole process; MASQUE scans run 4 at once on each HTTP version, all outbounds
  together, unless `concurrency` is set: leave it unset, as more can get the route blocked. The scanners that
  reach the network directly (no detour, or a direct one) share one store for the process,
  under the cache key `edge-scanner`; it is kept 30 days, in a compact form that an older core
  cannot read (it starts over). A Psiphon outbound with a `direct` detour is a first hop too.
  Searches and Psiphon attempts wait while the device has no network (no default interface, or the
  network or device paused through the platform's pause calls), so the app's network and sleep
  callbacks matter: they are what stops the probing.
- **WARP devices are kept, in a pool.** Registered devices are kept in one pool in the cache file
  (key `warp-profiles`), shared by every warp endpoint; each endpoint leases devices of its own,
  so several warp endpoints in one config never share one. A device is only replaced when
  Cloudflare says it is gone, disabled or out of quota, not when the network blocks it. Keep
  `store_warp_config` on, and a stable `unique_identifier` per endpoint (it takes its own device
  back first), or every start registers again (and Cloudflare limits registrations).
- **Status in OutboundInfo.** `OutboundInfo.status` (field 18, enum `Status`: READY, CONNECTING,
  RECONNECTING, SEARCHING, FAILED, REGISTERING) mirrors `adapter.Status`, so the app can show the
  state without parsing the label (in hiddify-core, uncommitted at the time of writing).
- **IP information from the cache.** At start every outbound shows the exit IP and country of
  the last run, from the cache, until a working test of this run looks them up again (a failed
  test leaves them as they are). The exit IP of WARP, Psiphon or a rotating proxy can change
  between runs, so `URLTestHistory.IpInfoFromCache` says which they are, and hiddify-core sends it
  as `IpInfo.from_cache`. Show such an IP as not confirmed yet (dimmed, or with a mark).
- **Where the server is, beside the exit.** `URLTestHistory.ServerIpInfo` is the IP information
  of the server an outbound connects to, its entry; `IpInfo` stays its exit. A relay or a tunnel
  through a CDN has two countries, and its name usually names the server's (hiddify-app #2837).
  It comes some time after the test, nil for an outbound without a single server, and
  `ServerIpInfoFromCache` marks the last run's. hiddify-core sends it as
  `OutboundInfo.server_ipinfo`. See [monitoring](features/groups/monitoring.md#where-the-server-is).
- **Core STARTED and a single proxy.** hiddify-core moves WAITING → STARTED from the ping of the
  `lowest` (lowest-delay) balancer when the profile has 2+ proxies. With only one proxy, `lowest`
  is not built; connectivity then uses that proxy's own ping (the select leaf) so the core does
  not stay WAITING ("Connecting") forever.
- **MASQUE devices from links.** The `masque` outbound never registers a WARP device: it needs
  `device`, and a config without one fails to load ("use the warp endpoint with mode masque").
  A device needs no `endpoint_public_key`: the edge's fixed key is built in. The port of an
  endpoint written as `ip:port` is used. A `masque://` link to WARP (an endpoint in WARP's ranges
  or under `cloudflareclient.com`, or Cloudflare's server name, or none) is a `warp` endpoint with
  `mode` `masque` (ray2sing): the link's key goes to `masque.device`, and a link without a key gets
  a saved or registered device from the WARP pool. When Cloudflare refuses `masque.device`, WARP
  remembers it in the cache file (`<unique_identifier>/refused-masque-device`) and takes a pool
  device, so the cache file matters for such configs too. ray2sing sets `unique_identifier` from
  the link's device id, else a hash of its key or endpoints, so renaming the profile keeps its
  devices. Only a link to another MASQUE server stays a `masque` outbound, and needs its key.
- **WARP over MASQUE in the warp endpoint.** A `warp` endpoint can now run MASQUE instead of
  WireGuard: `"masque": {"enabled": true}`, or any MASQUE setting (`vhttp`, `server_name`,
  `use_ipv6`, `tls`, …). Prefer this to a separate `masque` outbound: one endpoint handles
  registration, the scanner and failover for all three tunnels. An empty `"masque": {}` is
  dropped by the config parser and gives WireGuard, so always write `enabled` or a setting.
  `awg` and `masque` together fail the config. MASQUE needs the `with_masque` tag. The MASQUE
  device is saved apart from the WireGuard one (`<unique_identifier>/masque`), so switching an
  endpoint between the two does not break either.
- **Enrolled MASQUE devices (`device`).** A `masque` outbound can use a device enrolled
  elsewhere, as `masque://` share links carry it, instead of registering one through Cloudflare's
  API (often blocked). ray2sing writes `masque://` links to this option, and their `inner=` link as
  a second outbound whose detour is the first.
- **Self-hosted MASQUE.** Use upstream's `masque-client` (and `masque-server`). The Hiddify
  `masque` type is for WARP, and for a `masque-server` whose users have a `public_key`.
- **Display types.** WARP shows `WARP · WG`, `WARP · AWG` or `WARP · MASQUE`; the `masque`
  outbound shows `WARP · MASQUE`. After them comes the endpoint the scanner chose
  (` · 🔍 <address:port>`, or ` · 🔍 Not found`). If the app maps display types to icons or
  labels, match on the prefix.
- **Status, for every outbound and endpoint.** `IsReady() bool` is replaced by
  `Status() adapter.Status`: `StatusReady`, `StatusConnecting`, `StatusReconnecting`,
  `StatusSearching`, `StatusFailed` and `StatusRegistering`; `adapter.IsReady(o)` is the yes/no.
  `adapter.DisplayType(o)` is the type and what the status cannot say, nothing more: the
  resolvers a DNS tunnel uses (`MasterDNS · 3 resolvers`), the endpoint the WARP scanner chose.
  It has no status mark (no ` ⏳ Connecting...`, no `✔️`): hiddify-core sends the status on its
  own (`OutboundInfo.status`) and the app shows it. A failed outbound adds why it failed,
  `adapter.StatusError(o)`: `Invalid: bad uuid`, `WARP · WG: <error>`. While it is only
  connecting, the error of its last attempt goes to `OutboundInfo.error` and not to the type
  (SSH's last connection error, a WARP endpoint's last registration or start error, for example). The app's `typeWithoutStatus` still strips the
  marks an older core sends.
- **WARP registration fallback.** When registration through `profile.detour` fails, WARP (all
  three tunnels) tries again through every other outbound, direct included. That was already so
  for WireGuard and is kept; it lets a cold detour group not block registration, but it means
  Cloudflare's API can be reached outside the detour. If the app must never do that, it should
  not rely on `profile.detour` alone, or ask for an option to turn the fallback off. The `masque`
  outbound only uses its `profile.detour`.
- **MASQUE profile key.** The saved MASQUE profile is still keyed by the tag unless
  `unique_identifier` is set. If the app renames outbounds, set `unique_identifier` so the device
  is not registered again.
- **Schema.** `docs/schema.json` is generated again (`make schema`) and now covers the Hiddify
  options. Editors or validators that use it should take the new file.
- **Sensitive fields.** Properties that hold an address, credential, key or certificate carry
  `x-sensitive: true` in the schema ([Sensitive fields](features/sensitive-fields.md)).
  hiddify-core encrypts these values as `"enc:..."` strings in a field-encrypted config; an
  editor shows such a value as locked and lets the user replace it, never decode it.

## Security

- **MPTCP is off unless asked.** Inbounds and outbounds use Multipath TCP only with
  `tcp_multi_path: true`; the Go default (on, for listeners, since Go 1.24) is overridden in
  the code and by `godebug multipathtcp=0` in `go.mod`. A main module that builds sing-box
  into its own binary needs the same `godebug` line in its `go.mod`, as hiddify-core has, or
  `-X runtime.godebugDefault=multipathtcp=0` in its link flags; `internal/godebug.defaultGODEBUG`
  is not a symbol and does nothing. Keep inbounds on `127.0.0.1` unless the LAN really needs
  them, and keep the Linux kernel updated.

- **Not secure proxies.** `adapter.InsecureReason(box.Outbound(), tag)` says why an outbound or
  endpoint can be read or changed on the way to its server: `plaintext`, `no_cipher`,
  `weak_cipher` or `tls_insecure` (`C.Insecure*`), or "" when it is secure or a group
  ([proxy security](features/proxy-security.md)). hiddify-core sends it in
  `OutboundInfo.is_secure` and `insecure_reason`; the app marks those proxies in its list and
  explains the reason when one is tapped.

## Network changes and caches

- **Network change callbacks.** WARP and MASQUE now react to network changes: they check the
  current endpoint and only rescan when it fails, and they name the network by asking
  `cloudflare.com/cdn-cgi/trace` (or `speedtest.net`), not by SSID, so no location permission is
  needed. The DNS group clears its record of failed servers. All of this relies on the platform
  reporting interface changes as it does today; keep that working.
- **Cache file.** Scanner scores (endpoints, noises, and the tunnels of WARP auto mode, under
  `<unique id>/tunnels/warp-scanner`), the WARP config and the MASQUE profile are kept in the cache
  file. Keep `experimental.cache_file` enabled, with `store_warp_config` and `store_masque_config`
  where wanted; without the cache file, every start registers a new WARP/MASQUE device and scans
  from scratch.
- **Linux sleep and wake.** On desktop Linux the core now pauses and resets the network around a
  sleep by itself, from systemd-logind's `PrepareForSleep` on the system D-Bus, as it does on
  Windows. The app need not restart the core after a wake; a core that cannot reach the system bus
  (a sandbox without D-Bus access) only logs it at debug level and does without.
- **Wi-Fi rules and hot reload.** A `wifi_ssid` or `wifi_bssid` rule (route or DNS) that a hot
  reload adds now starts the Wi-Fi monitor and reads the SSID at once, so hiddify-core can add or
  toggle such a rule (for example, LAN sharing only on a trusted Wi-Fi) while connected.
  `NeedWIFIState()` turns true after such a reload: an Android app that asks for the location
  permission only when `NeedWIFIState()` is true at start should check it again after a hot reload,
  or the platform reads an empty SSID.
  See [Sleep, wake and Wi-Fi rules](features/sleep-wake-wifi.md).

## Reports

- **Crash, OOM and power reports are not encrypted.** The `encrypt` request is accepted and
  ignored, and archives are always named `.zip` (no more `.age`). Instead the archive leaves out
  the configuration and the list of open connections, and scrubs logs and other text of IP
  addresses, proxy links and DNS stamps, URL paths and queries, UUIDs, emails and key=value
  secrets. The app's "include configuration" option no longer adds the configuration. The app
  should stop showing an "encrypted" state for reports.

## Behaviour the app should know about

- **OOM killer inside a larger process.** `oomkiller.CountGoMemoryOnly()` makes the killer, its reports and `oomkiller.MemoryUsage()` count the Go runtime's memory instead of the process's footprint. hiddify-core calls it in the iOS Simulator, where the engine runs in the app's process under the network extension's 50 MB limit. Memory outside Go (cronet, the binary's own pages) is not counted there.
- **An interrupted start says so.** `StartedService.StartOrReloadService` returns
  `daemon.ErrStartInterrupted` (a `context.Canceled`) when a stop, another start or
  `InterruptStart` gave it up, and leaves the status IDLE; it returned nil, as for a start that
  worked. hiddify-core can tell a cancelled start by `errors.Is(err, daemon.ErrStartInterrupted)`
  instead of reading its own context (`contextErr`) after a nil.
- **Route probe (hiddify-app#2792).** `Router().(adapter.RouteProber).ProbeRoute` walks the route
  rules for a destination without opening a connection, and `adapter.ContextWithDNSTrace` records
  the DNS rules and servers its queries used. Sniff actions are skipped (pass the expected domain
  in `metadata.Domain`); a `resolve` action does a real DNS query. See
  [route probe](features/route-probe.md).
- **Aether's MASQUE and WARP options (hiddify-core#232, #233).** The fork has Aether 2.5's
  additions as options, off by default unless noted, see [WARP](features/protocols/warp.md),
  [WARP over MASQUE](features/protocols/warp-masque.md) and
  [the scanner](features/protocols/warp-scanner.md):
  - MASQUE (outbound and the warp endpoint's `masque`): `server_names` (more server names,
    searched like the noise presets; `*.domain` gets a random label), `tls.disable_sni`, `opener`
    (STUN and QUIC v2 packets ahead of HTTP/3), `data_check` (DNS queries and a 100 KB download
    through the tunnel before it counts as connected), `stall_timeout`, which is **on by default**
    (6 s) in the warp endpoint only: a connection that sends and gets nothing back is left for another endpoint, and `refused_retries`, which is **on by default** (3): a
    server that answers CONNECT-IP with 400 is tried again at once on a new connection.
    HTTP/3 connections also carry a QUIC connection ID now; `disable_connection_id` turns it off.
  - warp endpoint: `nat64` (dial the WireGuard peer through a public NAT64 behind a detour, so
    the exit is abroad), `persistent_keepalive_interval`, `peer_outside_ranges` (`last` by
    default, a behaviour change: an API peer outside WARP's ranges is dialed last) and
    `profile.check_on_reject` (on by default).
  - scanner: `mode: stealth`, `probe_interval`, `probe_jitter`, `enough`, `port_order`,
    `exclude_addresses`, `colos` and `exclude_colos` (keep to, or stay away from, Cloudflare data centers by
    airport code; the app's scanner settings have both).
  The NAT64 gateways are run by third parties, who see the tunnel's timing and volume: that is
  why `nat64` stays off unless the config asks for it. hiddify-core turns `opener`
  and `nat64` on only for `aether://` links, as Aether does by default, and `data_check` for every
  WARP endpoint that can run MASQUE, unless the link says `data_check=0`.
- **Exit abroad for MASQUE (`handshake_detour`, Aether's handoff).** The MASQUE HTTP/3 handshake
  goes through the outbound named there (for example a Psiphon outbound with `egress_region`), then
  the QUIC connection moves to a direct socket, so the exit follows the detour and the traffic goes
  direct. HTTP/3 only (`vhttp: h3` is best; `auto` often ends on HTTP/2 first). If Cloudflare
  does not accept the move, the connect fails with the reason and is tried again. An app "exit
  country" setting can build it: a Psiphon outbound with the region, set as `handshake_detour`.
- **Psiphon `protocol_mode` and `server_entries_file`.** `protocol_mode` `direct` and `cdn` now
  also turn tactics off (Aether's lesson), worth offering on blocked networks; hiddify-core's chain
  Psiphon hop reads `mode` and sets `protocol_mode`. An `egress_region` that is no two-letter code now fails at load (it never connected), and
  a failed start reports the cause and the core's last notices, fit to show to users.

- **Flatpak and AppImage apps in route rules (Linux desktop, #50).** The process lookup reports a
  Flatpak app's id as a package name and an AppImage's `.AppImage` file as a process path, see
  [Flatpak and AppImage in process rules](features/linux-app-rules.md). An app rule editor on
  Linux can offer `package_name` for Flatpak apps; nothing changes on Android.
- **A failed `resolve` lookup does not fail the connection (hiddify-app #2687).** It is logged
  as a warning and the connection is routed by its domain, as without the rule. The rule hands
  every outbound the addresses it found, a proxy included: the proxy gets the IP, not the domain.
- **Jitter, for the gaming and streaming goals (hiddify-app #2522).** With the monitoring's
  `measure_jitter`, each outbound's test also measures its jitter
  (`URLTestHistory.jitter`, in ms), and a `lowest-delay` balancer with `jitter_weight` ranks by
  delay plus that weight times the jitter, see [balancer](features/groups/balancer.md).
  hiddify-core turns both on only for its gaming and streaming goals (`default-proxy`), since the
  probe costs one connection and a few requests per test of every proxy. A pool of one slot
  (first-alive) sends everything through one member: `Balancer.SendsThroughOne` tells the core to
  show it as the member in use.

- **The proxies of a chain hop have a keep top of their own (hiddify-app#3166).** hiddify-core puts the proxies that a
  hop takes from another profile in `keep_top.separate`, by the hop's filter (`profile.filter` of `unblocker` and
  `extra-security`, with the names a profile's filter has: `keep-top`, `keep-tags`, `keep-names`, ...). The app sends it from
  the hop's own filter of that profile; without it, the main profile's `keep-top` settings count for the hop too. Changing it
  while connected needs only the hot reload. See [lazy outbounds and keep top](features/groups/keep-top.md).
- **Keep top is the core's own now, and the proxy list is always whole.** hiddify-core no longer
  drops proxies from the config and hot reloads to keep the fastest few. With `keep-top`,
  `keep-top-countries` or keep-top answering set, it marks the profile's proxies `lazy`, whatever
  their number, and sets `experimental.monitoring.keep_top`
  (`count`, `answering`, `countries`, `batch` from the new setting `keep-top-batch`, `quick`), see
  [lazy outbounds and keep top](features/groups/keep-top.md). So the core lists every
  proxy of the profile at all times, and marks the ones at rest (`OutboundInfo.resting`): not
  loaded, not tested, not used by the groups. The app shows those folded away under the proxies
  in use, without a loading mark. Selecting one takes it out of rest and tests it; a tap on its
  ping tests it; a URL test or a speed test of a group is of the ones in use. The proxies the
  user keeps loaded (`keep-top-pinned`, a list of tags, from the proxy's details) are always in
  use beside the fastest. The group of a routing rule's proxy filter (hiddify-core) keeps its own
  fastest in use too (`keep_top.groups`): only those of its proxies join the ones in use.
  `OutboundGroup.keep_top_picking` says a pick is under way, for the
  footer of the list; it is also true while keep top fills a free place or tests the proxies at
  rest again (after 10 and 30 minutes, then 1, 2, 4 and every 6 hours), which needs nothing from the app. A proxy at
  rest that answers a test of the list is used at once while a place is free, and in the place of
  the slowest kept one when it is faster. With every place taken, keep top looks at the proxies at
  rest again every `keep_top.refresh` (1 hour), and at once after a reload that brings proxies never
  tested (a subscription's update); `keep_top_picking` is true meanwhile. While the first pick still has proxies
  to test, the core reports `WAITING`, not `NO_AVAILABLE_PROXIES`
  (`OutboundMonitoring.KeepTopSearching`). Keep top manages the outbound proxies whose start is
  cheap (VLESS, VMess, Trojan, Shadowsocks, SOCKS, HTTP, Hysteria, Hysteria2, TUIC, AnyTLS,
  ShadowTLS, SSH, Naive, Mieru, Snell, TrustTunnel, Sudoku); endpoints (WireGuard, AmneziaWG,
  WARP), Psiphon, Tor and the DNS tunnels run for the whole run, whatever `keep-top` says. The
  app does not send `keep-top-batch` yet; the core's default is 10. `keep-top-first-found` (the
  user's switch) sets `keep_top.first_found`, and hiddify-core sets `first_found_count` to
  max(2 × count, min(20, 4 × count)) so the pick keeps the fastest of more than count working. `keep-top-max-ping` (milliseconds, the
  user's ping limit) sets `keep_top.max_delay`: slower proxies rest like dead ones. `keep-top-same-country` (the user's switch) sets
  `keep_top.same_country`: only proxies whose server is in the country of their exit are kept, and it
  turns keep top on by itself, as `keep-top-countries` does. Changing `keep-top`,
  `keep-top-batch`, `keep-top-quick`, `keep-top-countries` or `keep-top-same-country` while connected needs only the hot
  reload the app already asks for after a settings change: it changes no outbound, so the core
  is not restarted and no connection is cut. Fewer to keep takes effect at once, by the pings
  the core has; more starts a pick for the others while the kept ones stay in use. Turning keep
  top on or off replaces the profile's proxies (still a hot reload). `keep-tags` (keep chosen)
  still drops the other proxies from the config. A proxy the filters leave out but a running one
  goes through (its detour) still runs, as `keep_top.helpers`: no group and no list has it.
- **Fields that can not be read.** A link with an optional field that can not be read (`fm`, `dialMode`, `quicParams`, the
  XHTTP `extra`) keeps its server, which runs without the field. ray2sing puts the field and the reason in the dialer
  option `field_errors`, which changes nothing in how the proxy runs; hiddify-core tells them in
  `OutboundInfo.field_errors`, and the app lists them in the proxy's details.
- **finalmask follows Xray v26.10.** `xdns` takes `domains` as `{"names": [...]}` and
  `resolvers` as `{"addrs": [...]}`, with DoH resolvers (`https://…` plus `tlsConfig`); the older
  string forms still load. New masks: `udphop`, noise `type: "exp"` and `script`. Masks are now
  dialed through: `xdns` and `udphop` open their own sockets with the outbound's dialer. Links
  carry finalmask as JSON (`fm=`), which ray2sing passes through unchanged, so nothing to change
  in link parsing for the new masks.
- **XDRIVE.** The `xdrive` transport needs VLESS with `encryption` for an Xray server. The
  outbound's `server` and `server_port` are required but unused; the app may show them as
  meaningless for such a profile. All proxy connections share storage sessions (Mux.Cool), which
  close after 16 idle seconds: a profile on Google Drive is still slow and spends API quota, so a
  URL test every few minutes costs a session each time.

- **URL test.** A dial that fails because the path is dead moves the group to another member
  immediately, without closing live connections, so the selected member can change between tests.
  `failover` keeps a member until it fails. A URL test or balancer that moves now signals
  monitoring at once, as a selector does, so the proxy list stream updates without waiting for
  the next test.
- **WARP behind a group.** WARP (and the `masque` outbound) moves at once when the user changes a
  selector in its detour, but follows a URL test or balancer at most every 30 seconds, through a
  new tunnel that replaces the old one only once it connects. hiddify-core's chain mode
  `selectable` relies on this: in Extra Security its WARP hops dial through `select`, and the user can move both
  `select` and the hop selector on the fly. The app offers `selectable` as a
  mode of both hops; the proxy list then has a selectable group named after the hop (`🔒 Extra
  Security · Selectable` or `🔓 Unblocker · Selectable`; its tag ends in `§hide§` like every chain
  hop, so do not hide it) whose items are `Lowest → <hop>` (the
  default, a lowest-delay balancer) and each WARP tunnel and Psiphon, moved with `SelectOutbound`.
- **Why a proxy failed.** The URL test history keeps the error of a failed test (`Error`), and an
  outbound that is not ready says why through `adapter.StatusError` (WARP and MASQUE: a refused
  registration, a tunnel that does not connect, with the tunnel's last connect error). hiddify-core
  passes either to the app as `OutboundInfo.error`, for the proxy's details. A result loaded from
  the cache keeps its error only until the next test. See
  [Monitoring](features/groups/monitoring.md).
- **Fake DNS rule.** The DNS rules hiddify-core generates set `strategy`, which keeps sing-box in
  legacy DNS mode. A `query_type` (or `ip_version`) matcher in any DNS rule then makes the router
  refuse to start, with "Legacy `strategy` DNS rule action option is deprecated", and the app
  stays on Connecting. The fake IP rule therefore matches every query with `bypass_if_failed`;
  queries other than A and AAAA fail at the fake IP server, at debug level only, and go on to
  the remote rule. See [bypass_if_failed](features/dns/dns-bypass-if-failed.md).
- **DNS predefined answers.** In legacy DNS mode, A/AAAA records in 10.0.0.0/8 and
  2001:4188:2:600::/64 are removed from `predefined` answers (`dns/blocked_checker.go`). This is
  deliberate and tested, but a predefined answer in those ranges returns nothing; keep it in mind
  when generating predefined rules.
- **Rule sets.** A remote rule set without a cached copy starts empty and is downloaded once the
  service is up; a failed download is retried after 1 s, 10 s, 30 s, 1 min, 5 min, 10 min, then
  every 30 min. Rules that depend on it apply only once it arrives.
- **Reverse tunnel.** `tunnel_server` / `tunnel_client` now carry traffic: route rules must set
  `override_tunnel_destination` on the server.
- **Adaptive processors.** hiddify-core sets `experimental.debug.procs` to `{"enabled": true}` in
  the config it builds (`setProcs`), so the core runs on one Go processor while it has little to
  do and takes more under load, see [adaptive processors](features/adaptive-processors.md).
  The number is the whole process's, but only Go code runs on it: on Android and iOS, where the
  core shares a process with the app, Dart and the UI are not touched. It is off for a config
  that does not set it. `GOMAXPROCS` in the environment is left alone, `HIDDIFY_PROCS=off` turns
  the governor off whatever the config says, and the core logs
  `procs: 1 Go processor(s) while there is little to do, up to N under load` when it starts. If
  users report stutter in calls or games during heavy downloads, `"min": 2` is the setting to
  offer.
- **Paced reads.** No setting: a connection that brings megabytes a second is read a moment
  later (at most 2 ms), see [paced reads](features/paced-reads.md).
  `HIDDIFY_NO_READ_PACE=1` in the environment turns it off, to compare.

## Call tunnel (if shipped)

- The call link is the tunnel's only key: anyone with it can read the tunnel or use the server as a
  proxy. Treat join links as secrets in the UI, in shared configs and in logs. The server logs the
  link of a call it creates, which is how the user learns it.
- Account cookies and the Dion password are stored in the config in plain text; store configs
  that contain them with the same care as other credentials.
- Only the server side (inbound) needs an account; the client joins as a guest. Blink is the
  exception: both sides need one. Bitrix24 has no server side in this build.
- **Blink login.** With `credentials_path` set and no login yet, the core writes a login link to the
  log at level info ("call[blink]: log in: open this link …") and waits until it is opened in the Blink
  app. The log is the only place that shows it, so an app that ships Blink must let the user see it
  there. The link logs in, so it must not be in a shared log: the reports of the core remove it.
- **`credentials_path` is a file name**, kept in `data/call` of the working directory, which must
  stay between runs. The files hold logins: leave them out of backups and of diagnostics that are
  shared. Deleting a profile does not delete its file.
- **Known limitations.** The client side connects again by itself, at the start and when its call
  ends. The server side does not always. The `vk` server side also serves a client that uses the
  data channel past the router. See "Known limitations" in the
  [call tunnel page](features/protocols/call.md).
- Not tested on any of the real services in Hiddify.

## Real Delay in hiddify-app

- **Behaviour change — URL tests accept only a 2xx answer.** URL tests (Real Delay, monitoring,
  urltest and balancer groups) now send HTTP GET instead of HEAD and count a proxy as working only
  when the test URL answers with a 2xx status. A redirect (it is not followed), 4xx or 5xx now
  fails the test, where upstream sing-box accepts any HTTP answer. The default URLs
  (`generate_204`, `cp.cloudflare.com`) answer 204 and are not affected. A user's custom test URL
  that answers with a redirect, such as `http://1.1.1.1` (301), now shows every server as failed:
  the app should use a URL that answers 2xx (best a `generate_204`-style 204), and may say so where
  the user enters the test URL. No gRPC or Flutter change is needed.
- In Unified Delay both requests are checked. The warm-up body is read up to 64 KiB so the measured
  request reuses the connection; with a larger body the connection cannot be reused, so the first
  request's delay is reported and no second request is sent.
- A successful probe under 1 ms is reported as 1 ms; 0 still means pending or failed.
- The IPv6 check of `verify_ipv6` is not changed: it still accepts any HTTP answer.

## Deferred, needs the app

- **Android auto-redirect rework** (from reF1nd 74f12fb8) is not ported: it changes the gomobile
  `PlatformInterface`, so it needs matching changes in hiddify-app's Android code.

## Upstream sync (sing-box 4047513)

The fork now follows upstream `testing` at `4047513ce96b` (after beta.1). Upstream wins where both
changed the same code; Hiddify fixes were kept on top. For hiddify-core and the app:

- **SSTP.** New `sstp-client` / `sstp-server` endpoints; tag `with_sstp` is in `TAGS`. hiddify-core
  needs it in `PROTOCOL_TAGS`. New `path` on both and `"tls": {"enabled": false}` on the server; an older core
  refuses a config that has `path`. See [SSTP](features/protocols/sstp.md).
- **TLS fragment is a string.** `tls_fragment` (route action and outbound TLS) is `segment`,
  `disorder` or `record`, not a bool; `tls_record_fragment` is gone. A bool `true` in an old profile
  has to become `"segment"`.
- **libbox API.** `ConnectionOwner`, `WIFIState`, `PlatformUser`, `SetupOptions` and others are
  value types; `StringIterator`, `Connections` and `ErrorMessage.Encode` are gone. The Hiddify
  `PlatformInterface.SystemCertificates()` now returns `[]string`. Reports are not encrypted any more.
- **Removed.** The OpenVPN certificate common name fallback for the peer user, and the `ccm` and
  `ocm` services. The OpenVPN and OpenConnect adapters are one generic VPN adapter.
- **Forks.** `sing`, `sing-vmess`, `sing-openvpn`, `wireguard-go` and `sing-tun` were merged with the
  upstream versions pinned by `go.mod`. Push each fork branch before the submodule pointers.

## Network spread (internet bonding)

- `route.default_network_strategy: "spread"` uses every network of the device at once ([page](features/network-spread.md)).
  hiddify-core sets it, with `auto_detect_interface`, from the setting `network-bonding`, and gives the
  direct outbounds `network_strategy: "default"`. It cannot be hot reloaded: the app reconnects.
- On Android the app must request the mobile network (`ConnectivityManager.requestNetwork`) while the
  setting is on, and call `UpdateDefaultInterface` again when any network comes, goes or gets
  addresses, as the core reads the list of networks only then. A VPN network must be reported as
  `InterfaceTypeOther`, or the core would use it as one of the networks.

## Fork sync of December 2026

- **Silent proxies.** An HTTP or SOCKS proxy that accepts and never answers fails after 15 s, so the app shows an error sooner.
- **Failed Tailscale.** The core starts without it. `TailscaleEndpointStatus` has the backend state `Failed`, and its
  `stateText` holds the reason: show it.
- **Bad AmneziaWG sizes.** Such a proxy loads as an invalid outbound with its error; the rest of the profile works.
- **Servers.** A MASQUE server ignores the routes its clients announce unless the user has `allowed_routes`. An XHTTP server
  believes `X-Forwarded-For` only from private addresses or `trusted_proxies`: list the CDN's ranges there.
- **New options.** `disable_connection_id` (WARP over MASQUE; `disable-connection-id` in hiddify-core's WARP hop) and
  `tcp_fragment` (mieru), both off by default.

## Repositories

All forks have GitHub repos under `github.com/hiddify/` (`sing-tun`, `gvisor`, `wireguard-go`,
`amneziawg-go`, `sing-mux`, and the older ones). Nothing has been pushed yet: push each fork's
branch before pushing hiddify-sing-box, or the submodule commits cannot be fetched.
