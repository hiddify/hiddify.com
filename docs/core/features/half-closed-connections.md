# Half-closed connections

[All Hiddify features](index.md){ .hi-back }

A TCP connection ends one direction at a time. Once one side has ended and nothing passes in the
other direction for 2 minutes, the connection is closed. There is no option: it is always on.

## Why use it

A program may end its side after a request and still wait for the answer, so the core must keep the
other direction open. It used to wait for it without a limit. A server that forgot the connection,
or an app that never closes its socket, then held two sockets, a goroutine and its buffers until the
core stopped. On a phone or a small server these add up over days.

## How it gets past filtering

It does not. It only frees memory and sockets.

## How it works

- The count starts when the first direction has ended, and every byte in the other starts it again.
  A download that goes on after a half-close is not cut, however long it takes.
- A connection with both directions open has no such limit, idle or not.
- Connections that the go stack of the TUN carries without the core copying them have the same limit.
  There, data the app acknowledges counts too, so an app that reads slowly is not cut. The app gets a
  normal end if it ended first and has everything the server sent, and a reset otherwise.
- A connection the core copies gets a reset when the app ended first: the answer did not end, and must not
  look complete.
- UDP is not affected; it has its own timeouts (`udp_timeout`).

## Configuration

There is nothing to configure.

## Notes

- A program that ends its side and then waits more than 2 minutes for the first byte of the answer
  loses the connection.

## Sources and credits

- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): the idea and the code of the go stack.
