# Face Recognition App

Real-time face detection & recognition using Next.js, face-api.js, and PostgreSQL.

## Setup

### 1. Start PostgreSQL
```bash
docker-compose up -d
```

### 2. Configure environment
Edit `frontend/.env.local`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/facedb
```

### 3. Run the app
```bash
cd frontend
npm run dev
```

Open http://localhost:3000

## Usage

1. Allow camera access
2. Point camera at a face — detection runs every 1.5s
3. Enter a name and click **Register** to save the current face
4. The app will identify registered faces automatically
5. Remove registered persons from the list at any time

## Stack
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Face Detection**: face-api.js (runs 100% in browser)
- **Database**: PostgreSQL (face descriptors stored as float arrays)
- **API**: Next.js API routes (`/api/persons`, `/api/detect`)
