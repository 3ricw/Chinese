#!/bin/zsh
# Double-click to run the app on this Mac. YouTube needs a web address, so opening
# index.html directly can't play songs. Keep this window open while you study.
cd "${0:A:h}" || exit 1
url=http://localhost:8765/
if curl -fs "$url" 2>/dev/null | grep -q 'assets/lantern-lane-'; then open "$url"; exit; fi
if ! /usr/bin/python3 -c '' 2>/dev/null; then
  echo "This needs Python 3. Run: xcode-select --install"
  echo "Or use https://3ricw.github.io/Chinese/"; read -r; exit 1
fi
/usr/bin/python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &
server=$!; trap 'kill $server 2>/dev/null' EXIT INT TERM HUP
for n in {1..30}; do curl -fs "$url" >/dev/null 2>&1 && break; sleep .2; done
if ! kill -0 $server 2>/dev/null; then echo "Port 8765 is in use by something else."; read -r; exit 1; fi
open "$url"
echo "Eric's Chinese is running at $url"
echo "Close this window to stop it."
wait $server
