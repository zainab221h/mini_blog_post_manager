from typing import List

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator


app = FastAPI(title="Mini Blog Post Manager API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PostCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    body: str = Field(..., min_length=1, max_length=2000)

    @field_validator("title", "body")
    @classmethod
    def require_text(cls, value: str) -> str:
        stripped_value = value.strip()
        if not stripped_value:
            raise ValueError("Field cannot be empty.")
        return stripped_value


class Post(PostCreate):
    id: int


posts: List[Post] = [
    Post(id=1, title="Hello World", body="My first post"),
]
next_post_id = 2


@app.get("/posts", response_model=list[Post])
def get_posts() -> list[Post]:
    return posts


@app.post("/posts", response_model=Post, status_code=status.HTTP_201_CREATED)
def create_post(payload: PostCreate) -> Post:
    global next_post_id

    post = Post(id=next_post_id, title=payload.title.strip(), body=payload.body.strip())
    posts.append(post)
    next_post_id += 1
    return post


@app.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(post_id: int) -> None:
    for index, post in enumerate(posts):
        if post.id == post_id:
            posts.pop(index)
            return None

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Post with id {post_id} was not found.",
    )
