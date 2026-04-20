# Smart AI Log Analyzer with Secure Authentication & Dashboard

Beginner-friendly full-stack project built with React, Node.js, Express, MongoDB, JWT, bcrypt, Multer, Docker, and Render-ready deployment settings.

## Folder Structure

```text
Smart_Analyzer/
|-- backend/
|   |-- config/
|   |   `-- db.js
|   |-- middleware/
|   |   `-- authMiddleware.js
|   |-- models/
|   |   |-- Analysis.js
|   |   `-- User.js
|   |-- routes/
|   |   |-- analyzerRoutes.js
|   |   `-- authRoutes.js
|   |-- utils/
|   |   `-- analyzeLogs.js
|   |-- .env.example
|   |-- package.json
|   `-- server.js
|-- frontend/
|   |-- src/
|   |   |-- pages/
|   |   |   |-- DashboardPage.jsx
|   |   |   |-- LoginPage.jsx
|   |   |   `-- RegisterPage.jsx
|   |   |-- api.js
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   `-- styles.css
|   |-- index.html
|   |-- package.json
|   `-- vite.config.js
|-- .dockerignore
|-- Dockerfile
|-- docker-compose.yml
`-- README.md
```

## Features

- User registration and login with hashed passwords using `bcryptjs`
- JWT authentication with token storage in `localStorage`
- Protected routes for log upload and dashboard access
- `.txt` log upload using `multer`
- Log analysis for total entries, warnings, errors, and anomaly status
- Smart analysis for most frequent error and top 3 repeated log lines
- Suggestion engine based on log health
- Clean, responsive dashboard with upload state, errors, and logout
- Dockerized full-stack setup with MongoDB through Docker Compose

## Backend APIs

- `POST /api/register`
- `POST /api/login`
- `POST /api/upload`
- `GET /api/dashboard`

## Local Setup

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Create environment file

Create `backend/.env` from `backend/.env.example`.

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-log-analyzer
JWT_SECRET=change_this_secret
NODE_ENV=development
```

### 3. Run the application

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

Open:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## Sample Log File

```text
INFO Server started successfully
WARNING Disk usage is above 75%
ERROR Database connection failed
ERROR Database connection failed
INFO Request completed
ERROR Timeout while contacting payment service
```

## Docker

### Build image

```bash
docker build -t your-dockerhub-username/smart-ai-log-analyzer:latest .
```

### Push image

```bash
docker login
docker push your-dockerhub-username/smart-ai-log-analyzer:latest
```

### Pull image

```bash
docker pull your-dockerhub-username/smart-ai-log-analyzer:latest
```

### Run locally from Docker Hub image

```bash
docker run -p 5000:5000 ^
  -e PORT=5000 ^
  -e NODE_ENV=production ^
  -e MONGO_URI=mongodb://host.docker.internal:27017/smart-log-analyzer ^
  -e JWT_SECRET=change_this_secret ^
  your-dockerhub-username/smart-ai-log-analyzer:latest
```

### Docker Compose

```bash
docker-compose up --build
```

The compose file starts:

- `app` on port `5000`
- `mongo` on port `27017`

## GitHub Upload

Important: this project should be its own Git repository. If your current Git root is a parent folder like `C:\Users\hp`, initialize Git inside `Smart_Analyzer` before pushing.

```bash
cd Smart_Analyzer
git init
git branch -M main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<your-username>/smart-ai-log-analyzer.git
git push -u origin main
```

## Render Deployment Steps

1. Push this project to GitHub.
2. Create or use a cloud MongoDB database such as MongoDB Atlas and copy the connection string.
3. Build and push the Docker image to Docker Hub.
4. Open Render and create a new `Web Service`.
5. Choose `Deploy an existing image from a registry`.
6. Enter your image:

```text
your-dockerhub-username/smart-ai-log-analyzer:latest
```

7. Set `Port` to `5000`.
8. Add environment variables:

```text
PORT=5000
NODE_ENV=production
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-secret>
```

9. Deploy the service.

### Render Notes

- Render has an ephemeral filesystem, so the local JSON fallback is only useful for local development.
- For production, always provide a real `MONGO_URI`.
- Keep `NODE_ENV=production` so Express serves the built React app from the backend container.

## Notes

- The backend serves the built React app in production mode.
- Each uploaded file is analyzed and the latest result is shown on the dashboard.
- Temporary uploaded files are removed after processing.
- The smart analysis logic is intentionally simple and easy to understand.
- If MongoDB is unavailable locally, the app falls back to a small JSON file store so registration and login still work during development.
