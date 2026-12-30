#!/bin/sh
sed 's/EMAIL_AUTORISE/dev@example.com/' /rules/firestore.rules > /srv/firestore.rules
exec firebase emulators:start --project demo-horaires --import /data --export-on-exit /data
