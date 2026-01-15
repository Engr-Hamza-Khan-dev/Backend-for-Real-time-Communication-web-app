import User from "../models/User.js";
import { io } from "../server.js";

// Get logged-in user's profile
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all users (only friends)
export const getAllUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id).populate("friends", "name email avatar bio onlineStatus lastSeen");
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    res.status(200).json(currentUser.friends);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get a user by ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: error.message });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, username } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Check if username is taken by another user
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser && existingUser._id.toString() !== userId) {
        return res.status(400).json({ message: "Username already taken" });
      }
      user.username = username;
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: error.message });
  }
};

// Upload avatar
export const uploadAvatar = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const avatarUrl = `/uploads/${req.file.filename}`;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.avatar = avatarUrl;
    await user.save();

    res.json({
      message: "Avatar uploaded successfully",
      avatar: avatarUrl,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search Users
export const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.json([]);

    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
        { username: { $regex: query, $options: "i" } }
      ],
      _id: { $ne: req.user.id } // Exclude self
    }).select("name email username avatar bio friends sentRequests requests");

    // Add friendship status to each user
    const usersWithStatus = users.map(user => ({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      isFriend: currentUser.friends.includes(user._id),
      requestSent: user.requests.includes(req.user.id), // I sent them a request
      requestReceived: currentUser.requests.includes(user._id) // They sent me a request
    }));

    res.json(usersWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send Friend Request
export const followUser = async (req, res) => {
  try {
    const { id } = req.params; // Target user ID
    const currentUserId = req.user.id;

    if (id === currentUserId) return res.status(400).json({ message: "Cannot send request to yourself" });

    const targetUser = await User.findById(id);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) return res.status(404).json({ message: "User not found" });

    // Check if already friends
    if (currentUser.friends.includes(id)) {
      return res.status(400).json({ message: "Already friends" });
    }

    // Check if request already sent
    if (currentUser.sentRequests.includes(id) || targetUser.requests.includes(currentUserId)) {
      return res.status(400).json({ message: "Request already sent" });
    }

    // Check if they sent us a request (auto-accept scenario)
    if (currentUser.requests.includes(id)) {
      return res.status(400).json({ message: "This user already sent you a request. Accept it instead." });
    }

    // Add to sent requests and their incoming requests
    currentUser.sentRequests.push(id);
    targetUser.requests.push(currentUserId);

    await currentUser.save();
    await targetUser.save();

    // Notify target user via socket
    io.to(id).emit("friend-request-received", {
      from: currentUserId,
      fromName: currentUser.name,
      avatar: currentUser.avatar
    });

    res.json({ message: "Friend request sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Accept Request
export const acceptRequest = async (req, res) => {
  try {
    const { id } = req.params; // ID of user who sent the request
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const requester = await User.findById(id);

    if (!currentUser || !requester) return res.status(404).json({ message: "User not found" });

    if (!currentUser.requests.includes(id)) {
      return res.status(400).json({ message: "No request found" });
    }

    // Remove from requests and sentRequests
    currentUser.requests = currentUser.requests.filter(reqId => reqId.toString() !== id);
    requester.sentRequests = requester.sentRequests.filter(reqId => reqId.toString() !== currentUserId);

    // Add to both users' friends lists (bidirectional friendship)
    currentUser.friends.push(id);
    requester.friends.push(currentUserId);

    await currentUser.save();
    await requester.save();

    // Notify requester via socket
    io.to(id).emit("friend-request-accepted-notification", {
      from: currentUserId,
      fromName: currentUser.name,
      avatar: currentUser.avatar
    });

    // Notify responder (current user) so their sidebar refreshes
    io.to(currentUserId).emit("friend-request-accepted-notification", {
      from: id,
      fromName: requester.name,
      avatar: requester.avatar
    });

    res.json({ message: "Request accepted", friend: { _id: requester._id, name: requester.name, avatar: requester.avatar } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject Request
export const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const requester = await User.findById(id);

    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Remove from my requests
    currentUser.requests = currentUser.requests.filter(reqId => reqId.toString() !== id);
    await currentUser.save();

    // Remove from their sent requests
    if (requester) {
      requester.sentRequests = requester.sentRequests.filter(reqId => reqId.toString() !== currentUserId);
      await requester.save();
    }

    // Notify requester
    io.to(id).emit("friend-request-rejected-notification", { from: currentUserId });

    // Notify responder (current user)
    io.to(currentUserId).emit("friend-request-rejected-notification", { from: id });

    res.json({ message: "Request rejected" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Pending Requests
export const getRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("requests", "name avatar bio email username");
    res.json(user.requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Sent Requests
export const getSentRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("sentRequests", "name avatar bio email username");
    res.json(user.sentRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel Sent Request
export const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params; // ID of user to cancel request to
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(id);

    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Remove from my sent requests
    currentUser.sentRequests = currentUser.sentRequests.filter(reqId => reqId.toString() !== id);
    await currentUser.save();

    // Remove from their incoming requests
    if (targetUser) {
      targetUser.requests = targetUser.requests.filter(reqId => reqId.toString() !== currentUserId);
      await targetUser.save();
    }

    res.json({ message: "Request canceled" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Friends
export const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("friends", "name email avatar bio onlineStatus lastSeen");
    res.json(user.friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Unfriend User
export const unfriend = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(id);

    if (!currentUser || !targetUser) return res.status(404).json({ message: "User not found" });

    // Remove from both friends lists
    currentUser.friends = currentUser.friends.filter(friendId => friendId.toString() !== id);
    targetUser.friends = targetUser.friends.filter(friendId => friendId.toString() !== currentUserId);

    await currentUser.save();
    await targetUser.save();

    // Notify target user via socket so their friend list refreshes
    io.to(id).emit("unfriended", { from: currentUserId });

    res.json({ message: "Unfriended successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Check Username Availability
export const checkUsername = async (req, res) => {
  try {
    const { username } = req.params;
    const existingUser = await User.findOne({ username });
    res.json({ available: !existingUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
