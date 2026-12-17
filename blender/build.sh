#!/bin/sh
set -eu
cd "$(dirname "$0")"
exec "${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --python-exit-code 1 --python build.py
