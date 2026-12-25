# Expense Tracker

## Run Locally

1. **Server:** Open the `server/` directory and run:
   ```bash
   npm install
   npm run dev
   ```
   Make sure the `server/.env` file is configured with the required environment variables.

2. **Client:** Open the `client/` directory in another terminal and run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy (Render + MongoDB Atlas)

1. **MongoDB Atlas:** Create a cluster and database user. Configure Network Access to allow your deployed backend to connect. Copy the MongoDB connection string and add `/expense_tracker` before the `?` query parameters.

2. **GitHub:** Push the entire Expense Tracker project folder to your GitHub repository.

3. **Render:** Create a new Web Service and connect your GitHub repository.
   - Build Command: `npm run build`
   - Start Command: `npm start`

4. **Environment Variables:** Configure the following variables in Render:
   - `MONGODB_URI` – Your MongoDB Atlas connection string.
   - `JWT_SECRET` – A secure random secret containing at least 32 characters.
   - `NODE_ENV` – `production`

5. **Deployment:** Deploy the service and verify that the backend and frontend are working correctly.
