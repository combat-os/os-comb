#!/bin/sh
set -e

npm run db:push
exec node src/index.js
