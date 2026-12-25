# Vaultly
Local: in server/ run `npm install` and `npm run dev` (needs .env); in client/ run `npm install` and `npm run dev`.

## Deploy (Render + MongoDB Atlas)
1. Atlas: create a cluster and database user, allow Render's access under Network Access, copy the connection string and add /vaultly before the `?`.
2. Push this folder to GitHub.
3. Render: new Web Service from the repo. Build: `npm run build`. Start: `npm start`.
4. Environment: MONGODB_URI, JWT_SECRET (32+ random characters), NODE_ENV=production.
