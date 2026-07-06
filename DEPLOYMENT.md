# HMS Care - Deployment Guide

This guide details steps to deploy the HMS Care Hospital Management System into production.

---

## 1. MongoDB Atlas Configuration

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new Database Cluster (e.g. Shared tier).
3. Under **Database Access**, create a user with read/write access.
4. Under **Network Access**, whitelist the target IP address range (for Render/Vercel serverless deployments, you may need to allow access from anywhere `0.0.0.0/0`).
5. Copy the MongoDB Connection String for Node.js (`MONGODB_URI`).

---

## 2. Backend Deployment on Render

1. Log in to [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository containing the HMS Care project.
4. Configure the Web Service:
   - **Name**: `hms-care-backend`
   - **Environment**: `Node`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Advanced** and add the following environment variables:
   - `PORT`: `5000`
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: *[Your MongoDB connection string]*
   - `JWT_SECRET`: *[A cryptographically secure secret string]*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: *[Your Cloudinary details]*
   - `EMAIL_USER`, `EMAIL_PASS`: *[Your email SMTP credentials]*
6. Click **Deploy Web Service**. Render will build and expose the backend URL (e.g., `https://hms-care-backend.onrender.com`).

---

## 3. Frontend Deployment on Vercel

### 1. Update Frontend API Base URL
For production deployments, the frontend needs to communicate with your live Render backend instead of localhost.
Update the Axios base instance configuration in **`frontend/src/services/api.js`** to point to the live Render backend URL if running in production mode, or use standard environment variables.
For instance:
```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});
```

### 2. Vercel Configuration (`vercel.json`)
Create a `vercel.json` file in the **`frontend/`** directory to route SPA routes correctly and prevent 404s on browser reloads:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### 3. Deploy
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New** and select **Project**.
3. Import your GitHub repository.
4. Configure Vercel settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, add:
   - `VITE_API_URL`: `https://hms-care-backend.onrender.com/api` (replace with your active Render URL)
6. Click **Deploy**. Vercel will build and launch your client app!
