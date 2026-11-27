#!/bin/sh
set -eu

exec ./node_modules/.bin/depcruise --config .dependency-cruiser.cjs src
