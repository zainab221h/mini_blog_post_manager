# Mini Blog Post Manager

This is my Full-stack MyPustak assignment with a FastAPI backend and React TypeScript frontend.

## Features

- `GET /posts` returns all in-memory posts.
- `POST /posts` creates a post with `title` and `body`.
- `DELETE /posts/{id}` deletes a post by id.
- React homepage displays posts, creates posts, deletes posts, shows loading states, handles API errors, and includes basic validation.

## Project Structure

```text
backend/
  main.py
  requirements.txt
frontend/
  src/
  package.json
README.md
```

## Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

## Frontend Setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://127.0.0.1:5173`.

## API Examples

Create a post:

```bash
curl -X POST http://127.0.0.1:8000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"New Post","body":"This is a new post"}'
```

Delete a post:

```bash
curl -X DELETE http://127.0.0.1:8000/posts/1
```
