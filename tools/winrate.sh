#!/bin/sh
# The three sets of 150 worlds the journal quotes, in parts, four at a time (about 4 minutes): tools/winrate.sh NAME=value ...
# e.g. sh tools/winrate.sh           the ordinary bot        sh tools/winrate.sh SETTLE=1 MATE=1    one that settles and takes company
cd "$(dirname "$0")/.." || exit 1
D=$(mktemp -d)
for off in 5 1005 5005; do for part in 0 50 100; do echo "$off $part"; done; done |
  ENVS="$*" OUT="$D" xargs -P 4 -L 1 sh -c 'env BUILT=1 $ENVS OFF=$(($0 + $1 * 13)) node tests/playtest.js 50 > "$OUT/$0.$1"'
for off in 5 1005 5005; do
  printf 'OFF=%s: ' $off
  cat "$D/$off".* | awk '/^won /{n += $2} END{print n " of 150"}'
done
cat "$D"/* | grep '^company\|^settled\|^homes\|^at the door'
rm -r "$D"
