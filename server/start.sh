npm run db:push
#!/bin/sh
set -e

npx prisma migrate deploy
node prisma/seed.js
exec node src/index.js
