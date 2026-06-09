import React, { FormEvent, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

type Post = {
  id: number;
  title: string;
  body: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const isFormValid = useMemo(
    () => title.trim().length > 0 && body.trim().length > 0,
    [title, body],
  );

  async function loadPosts() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/posts`);

      if (!response.ok) {
        throw new Error("Unable to load posts.");
      }

      const data = (await response.json()) as Post[];
      setPosts(data);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while loading posts.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isFormValid) {
      setError("Please add both a title and a body.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to create the post.");
      }

      const createdPost = (await response.json()) as Post;
      setPosts((currentPosts) => [...currentPosts, createdPost]);
      setTitle("");
      setBody("");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while creating the post.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(postId: number) {
    setDeletingId(postId);
    setError("");

    try {
      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete the post.");
      }

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== postId),
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while deleting the post.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="app-shell">
      <section className="page-heading" aria-labelledby="page-title">
        <div>
          <p>MyPustak Assignment</p>
          <h1 id="page-title">Mini Blog Post Manager</h1>
        </div>
        <div className="summary-pill" aria-label={`${posts.length} total posts`}>
          <span>{posts.length}</span>
          {posts.length === 1 ? "Post" : "Posts"}
        </div>
      </section>

      <section className="content-grid" aria-label="Blog post manager">
        <form className="post-form" onSubmit={handleSubmit}>
          <div className="panel-title">
            <span className="title-mark" aria-hidden="true">
              +
            </span>
            <h2>Create Post</h2>
          </div>

          <div className="field-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter post title"
              maxLength={120}
            />
          </div>

          <div className="field-group">
            <label htmlFor="body">Body</label>
            <textarea
              id="body"
              name="body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write your post"
              rows={7}
              maxLength={2000}
            />
          </div>

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Submit"}
          </button>
        </form>

        <section className="posts-panel">
          <div className="posts-header">
            <div className="panel-title">
              <span className="title-mark" aria-hidden="true">
                #
              </span>
              <h2>Posts</h2>
            </div>
            <button className="secondary-button" onClick={loadPosts} type="button">
              Refresh
            </button>
          </div>

          {error ? <p className="status error">{error}</p> : null}
          {isLoading ? <p className="status">Loading posts...</p> : null}

          {!isLoading && posts.length === 0 ? (
            <div className="empty-state">
              <p>No posts yet.</p>
              <span>Create your first post from the form.</span>
            </div>
          ) : null}

          <div className="post-list">
            {posts.map((post) => (
              <article className="post-card" key={post.id}>
                <div>
                  <span className="post-id">Post #{post.id}</span>
                  <h3>{post.title}</h3>
                  <p>{post.body}</p>
                </div>
                <button
                  className="delete-button"
                  disabled={deletingId === post.id}
                  onClick={() => void handleDelete(post.id)}
                  type="button"
                >
                  {deletingId === post.id ? "Deleting..." : "Delete"}
                </button>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
