#!/bin/sh
# work/ = the repo's library + Mani characters + the Office Dream shot files. Library files are not edited.
set -e
rm -rf work && cp -r lib work && mkdir -p work/shots && cp -r mani work/shots/nandu && cp office/shots/* work/shots/ && cp package.json work/
