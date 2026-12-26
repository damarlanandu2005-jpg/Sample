#!/bin/sh
# work/ = the repo's library + characters + the few newer files this video needs
set -e
rm -rf work && cp -r lib work && cp -r video/. work/ && cp -r mani work/shots/nandu && cp package.json work/
