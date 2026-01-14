# MaintAI Cloud Deployment Guide (Dockerfile Version)

Using a Dockerfile is the most reliable way to deploy to Google Cloud Run.

## 1. Verify Directory (Crucial)
Before running any commands, ensure you are in the root directory. Run:
```bash
ls -F
```
You **must** see `package.json`, `server.ts`, and `Dockerfile` in the output. If you don't, use `cd` to move into the correct folder.

## 2. Setup Environment
```bash
export PROJECT_ID=$(gcloud config get-value project)
export SERVICE_NAME="maintai-api-service"
export REGION="us-central1"
```

## 3. Enable APIs
```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

## 4. Build and Deploy
The presence of the `Dockerfile` tells `gcloud` exactly how to build your app, preventing the "Python" detection error.

```bash
gcloud run deploy $SERVICE_NAME \
  --source . \
  --region $REGION \
  --allow-unauthenticated \
  --update-secrets=API_KEY=GEMINI_API_KEY:latest
```

## Troubleshooting
- **Still seeing Python error?**: Make sure `Dockerfile` (capital D) exists in the exact folder you are running the command from.
- **Secret not found**: Ensure you have created `GEMINI_API_KEY` in Secret Manager.
- **Build Timeout**: The first build can take 2-3 minutes as it installs dependencies.
