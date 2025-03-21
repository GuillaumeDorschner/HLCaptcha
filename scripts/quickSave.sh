#!/bin/bash

rm -fr /media/guillaume/GUIGUI\ KEY/captchadef

rsync -av \
  --exclude=node_modules \
  --exclude=venv \
  --exclude=.venv \
  --exclude=__pycache__ \
  --no-perms --no-owner --no-group \
  ~/Desktop/captchadef /media/guillaume/GUIGUI\ KEY/

