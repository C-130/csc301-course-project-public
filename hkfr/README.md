# 1. Install PostgreSQL (Windows installer)
# 2. Install Node.js (from nodejs.org)


On a terminal run:
# 3. Create Postgres role & database
psql -U postgres
# → (enter postgres password)
CREATE ROLE user WITH LOGIN PASSWORD 'password';
CREATE DATABASE mydb OWNER agent;
ALTER ROLE agent CREATEDB;
\q

# 4. Copy & edit .env
cp .env.example .env
# → open .env and set:
#    DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public" 
same user password as when u created role
#    ACCESS_SECRET="secret_key_1" 
#    REFRESH_SECRET="secret_key_2"
#    SALT_ROUNDS=10
#    ACCESS_TOKEN_EXPIRY=15m
#    REFRESH_TOKEN_EXPIRY=7d

# 5. Install Node dependencies
npm install

# 6. Run Prisma migrations
npx prisma migrate dev

# 7. Start Next.js
npm run dev
# → open http://localhost:3000

# 8. (Optional) View data in Prisma Studio
npx prisma studio
# → opens http://localhost:5555