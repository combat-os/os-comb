npm run db:push
#!/bin/sh
set -e

npx prisma db push --accept-data-loss
node prisma/seed.js
exec node src/index.js
