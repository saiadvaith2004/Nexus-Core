# Nexus Core - Integrated Infrastructure Service

A production-ready infrastructure architecture integrating disparate backend services into a single cohesive system.

## 🚀 Overview
This system connects a **Metadata Service** and a **File Storage Service** through a central **Nginx Reverse Proxy**. It ensures high reliability, secure communication, and minimal service-to-service coupling.

### 🏗️ Architecture
- **Reverse Proxy (Nginx):** Central gateway routing all traffic (`/`, `/api/*`, `/storage/*`).
- **Metadata Service (Node.js/Postgres):** Handles storage and retrieval of resource metadata.
- **File Service (Node.js/MinIO):** Orchestrates object storage operations.
- **Persistence Layer:** PostgreSQL for relational data and MinIO for reliable object storage.
- **UI (React/Vite):** A premium, responsive interface to demonstrate the system integration.

## 📋 Prerequisites
- [Docker](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) (for local UI development)

## 🛠️ Step-by-Step Setup

1.  **Clone the infrastructure**
2.  **Configure Environment**
    - Copy `.env.example` to `.env`.
    - `POSTGRES_USER` and `MINIO_ROOT_USER` defaults are set for developer ease.
3.  **Start the Backend Stack**
    ```bash
    docker-compose up --build
    ```
4.  **Launch the UI**
    ```bash
    cd ui
    npm install
    npm run dev
    ```

## 🔗 Defined Routes & Endpoints

| Endpoint | Target Service | Function |
| :--- | :--- | :--- |
| `GET /api/health` | Metadata/File Service | Infrastructure heartbeat |
| `POST /api/metadata` | Metadata Service | Stores title, description, and filePath |
| `GET /api/metadata` | Metadata Service | Retrieves all stored metadata |
| `POST /api/upload-file` | File Service | Uploads binary stream to MinIO |
| `GET /api/get-file?fileName=...` | File Service | Streams file from object storage |
| `/storage/*` | MinIO Console | Direct access to object storage layer |
| `/` | UI | Main Application Interface |

## 🧪 Testing the System
- Visit `http://localhost:5173` for the UI. (Wait for Nginx to be ready on `localhost:80`)
- Use the upload form to submit a file. 
- Observe the synchronized log on the right panel.
- Verification: Clicking the download link on a log entry should stream the file back from the infrastructure.
