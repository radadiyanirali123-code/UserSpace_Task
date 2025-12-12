
import React, { useState, useMemo } from "react";


const currentUser = {
  id: 1,
  name: "john",
  friendsCount: 2, 
};


function getDailyPostLimit(friendsCount) {
  if (friendsCount === 0) return 0;              
  if (friendsCount === 2) return 2;             
  if (friendsCount > 10) return Infinity;       
  return 1;                                     
}


const initialPosts = [
  {
    id: 1,
    authorId: 2,
    authorName: "john",
    type: "image",
    url: "https://via.placeholder.com/400x250?text=Sample+Image",
    caption: "Hello",
    likes: 3,
    comments: ["Welcome"],
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    authorId: 3,
    authorName: "ajay",
    type: "video",
    url: "", 
    caption: "My first video post (mock).",
    likes: 1,
    comments: [],
    createdAt: new Date().toISOString(),
  },
];

const PublicSpace = () => {
  const [posts, setPosts] = useState(initialPosts);
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [commentInputs, setCommentInputs] = useState({});

  const dailyPostLimit = getDailyPostLimit(currentUser.friendsCount);


  const { postsTodayCount, remainingPosts } = useMemo(() => {
    const todayString = new Date().toDateString();

    const userPostsToday = posts.filter((p) => {
      const createdDateString = new Date(p.createdAt).toDateString();
      return p.authorId === currentUser.id && createdDateString === todayString;
    });

    const count = userPostsToday.length;
    const limit = dailyPostLimit;

    return {
      postsTodayCount: count,
      remainingPosts:
        limit === Infinity ? Infinity : Math.max(limit - count, 0),
    };
  }, [posts, dailyPostLimit]);

  const canPost = remainingPosts > 0;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected || null);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!canPost) {
      alert("You have reached your daily post limit.");
      return;
    }

    if (!file && !caption.trim()) {
      alert("Please add a file or a caption to post.");
      return;
    }

    let type = null;
    let url = "";

    if (file) {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      type = isVideo ? "video" : isImage ? "image" : "file";
      
      url = URL.createObjectURL(file);
    }

    const newPost = {
      id: Date.now(),
      authorId: currentUser.id,
      authorName: currentUser.name,
      type,
      url,
      caption,
      likes: 0,
      comments: [],
      createdAt: new Date().toISOString(),
    };

    setPosts((prev) => [newPost, ...prev]);
    setCaption("");
    setFile(null);
    
    e.target.reset && e.target.reset();
  };

  const handleLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, likes: p.likes + 1 } : p
      )
    );
  };

  const handleShare = (postId) => {

    alert(`Post ${postId} shared (simulated)!`);
  };

  const handleCommentChange = (postId, value) => {
    setCommentInputs((prev) => ({ ...prev, [postId]: value }));
  };

  const handleAddComment = (postId) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: [...p.comments, text] }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  const renderPostingInfo = () => {
    if (dailyPostLimit === 0) {
      return "You have 0 friends, so you cannot post on the public page.";
    }

    if (dailyPostLimit === Infinity) {
      return `You have more than 10 friends. You can post multiple times a day. (Posts today: ${postsTodayCount})`;
    }

    return `Daily limit: ${dailyPostLimit} post(s). Remaining today: ${remainingPosts}`;
  };

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "1.5rem",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <h1 style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>
        Public Space
      </h1>
      <p style={{ marginBottom: "0.5rem" }}>
        Friends: <strong>{currentUser.friendsCount}</strong>
      </p>
      <p style={{ marginBottom: "1rem", fontSize: "0.95rem" }}>
        {renderPostingInfo()}
      </p>

  
      <form
        onSubmit={handleCreatePost}
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "1rem",
          marginBottom: "1.5rem",
          background: "#fafafa",
          opacity: dailyPostLimit === 0 ? 0.6 : 1,
        }}
      >
        <h2 style={{ marginBottom: "0.75rem" }}>Create a post</h2>

        <textarea
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          style={{
            width: "100%",
            minHeight: "60px",
            padding: "0.5rem",
            marginBottom: "0.5rem",
            borderRadius: "6px",
            border: "1px solid #ccc",
            resize: "vertical",
          }}
          disabled={!canPost || dailyPostLimit === 0}
        />

        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
          disabled={!canPost || dailyPostLimit === 0}
          style={{ marginBottom: "0.75rem", display: "block" }}
        />

        <button
          type="submit"
          disabled={!canPost || dailyPostLimit === 0}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "999px",
            border: "none",
            cursor: canPost && dailyPostLimit !== 0 ? "pointer" : "not-allowed",
            background: canPost && dailyPostLimit !== 0 ? "#2563eb" : "#9ca3af",
            color: "white",
            fontWeight: 500,
          }}
        >
          Post
        </button>

        {!canPost && dailyPostLimit !== 0 && (
          <p style={{ marginTop: "0.5rem", color: "#b91c1c", fontSize: "0.9rem" }}>
            You’ve reached your daily post limit.
          </p>
        )}
      </form>

      {/* Posts feed */}
      <div>
        {posts.length === 0 ? (
          <p>No posts yet. Be the first to post!</p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                padding: "1rem",
                marginBottom: "1rem",
                background: "white",
              }}
            >
              <div style={{ marginBottom: "0.5rem" }}>
                <strong>{post.authorName}</strong>
                <span
                  style={{
                    fontSize: "0.8rem",
                    color: "#6b7280",
                    marginLeft: "0.5rem",
                  }}
                >
                  {new Date(post.createdAt).toLocaleString()}
                </span>
              </div>

              {post.caption && (
                <p style={{ marginBottom: "0.5rem" }}>{post.caption}</p>
              )}

              {post.type === "image" && post.url && (
                <img
                  src={post.url}
                  alt="User upload"
                  style={{
                    width: "100%",
                    maxHeight: "400px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "0.5rem",
                  }}
                />
              )}

              {post.type === "video" && post.url && (
                <video
                  controls
                  src={post.url}
                  style={{
                    width: "100%",
                    maxHeight: "400px",
                    borderRadius: "8px",
                    marginBottom: "0.5rem",
                  }}
                />
              )}

              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  👍 Like ({post.likes})
                </button>

                <button
                  type="button"
                  onClick={() => handleShare(post.id)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  🔄 Share
                </button>
              </div>

              {/* Comments */}
              <div style={{ marginTop: "0.5rem" }}>
                <p
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    marginBottom: "0.25rem",
                  }}
                >
                  Comments ({post.comments.length})
                </p>
                {post.comments.length > 0 && (
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      marginBottom: "0.5rem",
                      fontSize: "0.85rem",
                    }}
                  >
                    {post.comments.map((c, index) => (
                      <li
                        key={index}
                        style={{
                          padding: "0.25rem 0",
                          borderBottom: "1px solid #f3f4f6",
                        }}
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                )}

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentInputs[post.id] || ""}
                    onChange={(e) =>
                      handleCommentChange(post.id, e.target.value)
                    }
                    style={{
                      flex: 1,
                      padding: "0.4rem 0.5rem",
                      borderRadius: "999px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.85rem",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(post.id)}
                    style={{
                      padding: "0.4rem 0.9rem",
                      borderRadius: "999px",
                      border: "none",
                      background: "#10b981",
                      color: "white",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                    }}
                  >
                    Comment
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PublicSpace;

