#!/bin/sh
set -eu

# Include the standalone entry during the migration to src/.
set --
if [ -f poster-ratings.js ]; then set -- "$@" poster-ratings.js; fi
if [ -d src ]; then set -- "$@" src; fi
if [ "$#" -eq 0 ]; then
    echo 'Expected poster-ratings.js or src/ in the project root.' >&2
    exit 1
fi
exec ./node_modules/.bin/depcruise --config .dependency-cruiser.cjs "$@"
