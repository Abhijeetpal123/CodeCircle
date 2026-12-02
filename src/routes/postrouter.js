const express = require("express");
const Post = require("../models/post");
const postRouter = express.Router();
const { userAuth } = require("../middlewares/auth");

// CREATE POST
postRouter.post("/post", userAuth, async (req, res) => {
  try {
    const { title, content } = req.body;
    const createdBy = req.user._id;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Title and content are required.",
      });
    }

    const newPost = new Post({
      title: title.trim(),
      content: content.trim(),
      createdBy,
    });

    await newPost.save();

    await newPost.populate(
      "createdBy",
      "firstName lastName profilePic"
    );

    res.status(201).json(newPost);
  } catch (err) {
    console.error("CREATE POST ERROR:", err);

    res.status(500).json({
      message: "Failed to create post.",
    });
  }
});

// GET ALL POSTS
postRouter.get("/post", userAuth, async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate("createdBy", "firstName lastName profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (err) {
    console.error("GET POSTS ERROR:", err);

    res.status(500).json({
      message: "Failed to fetch posts.",
    });
  }
});

// GET SINGLE POST
postRouter.get("/post/:postId", userAuth, async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId).populate(
      "createdBy",
      "firstName lastName profilePic"
    );

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    res.status(200).json({
      message: "Post fetched successfully.",
      data: post,
    });
  } catch (err) {
    console.error("GET SINGLE POST ERROR:", err);

    res.status(500).json({
      message: "Failed to fetch post.",
    });
  }
});

// UPDATE POST
postRouter.patch("/post/:postId", userAuth, async (req, res) => {
  try {
    const { postId } = req.params;
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Title and content are required.",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    // Check post ownership
    if (String(post.createdBy) !== String(req.user._id)) {
      return res.status(403).json({
        message: "You are not authorized to edit this post.",
      });
    }

    post.title = title.trim();
    post.content = content.trim();

    await post.save();

    // IMPORTANT: Populate author details after updating.
    await post.populate(
      "createdBy",
      "firstName lastName profilePic"
    );

    res.status(200).json({
      message: "Post updated successfully.",
      data: post,
    });
  } catch (err) {
    console.error("UPDATE POST ERROR:", err);

    res.status(500).json({
      message: "Failed to update post.",
    });
  }
});

// DELETE POST
postRouter.delete("/post/:postId", userAuth, async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    // Check post ownership
    if (String(post.createdBy) !== String(req.user._id)) {
      return res.status(403).json({
        message: "You are not authorized to delete this post.",
      });
    }

    await Post.findByIdAndDelete(postId);

    res.status(200).json({
      message: "Post deleted successfully.",
    });
  } catch (err) {
    console.error("DELETE POST ERROR:", err);

    res.status(500).json({
      message: "Failed to delete post.",
    });
  }
});

module.exports = postRouter;