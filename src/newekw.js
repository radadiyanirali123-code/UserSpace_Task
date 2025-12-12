import React, { useState } from "react";

// Posting rules:
// 0 friends        => 0 posts/day (cannot post)
// exactly 2        => 2 posts/day
// more than 10     => unlimited posts/day
// other cases      => 1 post/day
function getPostLimit(friendsCount) {
  if (friendsCount === 0) return 0;
  if (friendsCount === 2) return 2;
  if (friendsCount > 10) return Infinity;
  return 1;
}

export default function App() {
  const [friendsCount, setFriendsCount] = useState(0);
  const [postsToday, setPostsToday] = useState(0);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState("");

  const postLimit = getPostLimit(friendsCount);

  const handlePost = () => {
    setMessage("");

    // Rule 1: must have at least 1 friend
    if (friendsCount === 0) {
      setMessage("❌ You must have at least 1 friend to post on the public page.");
      return;
    }

    // Rule 2: daily limit check
    if (postsToday >= postLimit) {
      const limitText = postLimit === Infinity ? "unlimited" : postLimit;
      setMessage(`❌ You reached today's posting limit (${limitText}).`);
      return;
    }

    // Rule 3: must upload file
    if (!file) {
      setMessage("❌ Please select a picture or video to upload.");
      return;
    }

    const mediaUrl = URL.createObjectURL(file);
    const mediaType = file.type.startsWith("video") ? "video" : "image";

    const newPost = {
      id: Date.now(),
      caption: caption || "(no caption)",
      mediaUrl,
      mediaType,
      likes: 0,
      shares: 0,
      createdAt: new Date().toLocaleString()
    };

    setPosts((prev) => [newPost, ...prev]);
    setPostsToday((prev) => prev + 1);
    setCaption("");
    setFile(null);
    setMessage("✅ Post uploaded successfully!");
  };

  const handleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { p, ...p, likes: p.likes + 1 } : p
      )
    );
  };

  const handleShare = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, shares: p.shares + 1 } : p
      )
    );
  };

  const renderHelperText = () => {
    if (friendsCount === 0) {
      return "You have 0 friends, so you cannot post on the public page.";
    }
    if (postLimit === Infinity) {
      return "You have more than 10 friends: you can post multiple times per day.";
    }
    if (friendsCount === 2) {
      return "You have exactly 2 friends: you can post 2 times today.";
    }
    if (friendsCount > 0 && friendsCount < 2) {
      return "You can post 1 time today.";
    }
    if (friendsCount >= 3 && friendsCount <= 10) {
      return "You can post 1 time today (friends between 3 and 10).";
    }
    return "";
  };

  return (
    <div className="app">
      <div className="card">
        <h1>🌐 Public Space</h1>

        {/* Top stats and friend count */}
        <div className="top-row">
          <div className="field">
            <label>Number of friends</label>
            <input
              type="number"
              min="0"
              value={friendsCount}
              onChange={(e) => setFriendsCount(Number(e.target.value) || 0)}
            />
          </div>
          <div className="stats">
            <p>
              <strong>Friends:</strong> {friendsCount}
            </p>
            <p>
              <strong>Today's posts:</strong> {postsToday}
            </p>
            <p>
              <strong>Daily limit:</strong>{" "}
              {postLimit === Infinity ? "Unlimited" : postLimit}
            </p>
          </div>
        </div>

        {/* Create post */}
        <div className="create-post">
          <h2>Create a post</h2>

          <label>Caption / Comment</label>
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write something..."
          />

          <label>Upload picture or video</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />

          <button onClick={handlePost}>Post</button>

          <p className="helper">{renderHelperText()}</p>
          {message && (
            <p
              className={
                message.startsWith("❌") ? "message error" : "message success"
              }
            >
              {message}
            </p>
          )}
        </div>

        {/* Public feed */}
        <div className="feed">
          <h2>📢 Public Page</h2>

          {posts.length === 0 ? (
            <p className="empty">No posts yet. Be the first to post!</p>
          ) : (
            posts.map((post) => (
              <article className="post" key={post.id}>
                <header className="post-header">
                  <div className="avatar">U</div>
                  <div>
                    <div className="post-user">Demo User</div>
                    <div className="post-date">{post.createdAt}</div>
                  </div>
                </header>

                <p className="post-caption">{post.caption}</p>

                <div className="post-media">
                  {post.mediaType === "video" ? (
                    <video controls>
                      <source src={post.mediaUrl} />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <img src={post.mediaUrl} alt="Post" />
                  )}
                </div>

                <div className="post-actions">
                  <button onClick={() => handleLike(post.id)}>
                    👍 Like ({post.likes})
                  </button>
                  <button onClick={() => handleShare(post.id)}>
                    ↗ Share ({post.shares})
                  </button>
                  <button disabled>💬 Comment</button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}