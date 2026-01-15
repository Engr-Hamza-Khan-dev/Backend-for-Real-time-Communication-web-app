import Group from "../models/Group.js";
import User from "../models/User.js";
<<<<<<< HEAD
import Message from "../models/Message.js";
=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

// Create a group
export const createGroup = async (req, res) => {
    try {
        const { name, description, members } = req.body;
        const createdBy = req.user.id;

        if (!name || !members || members.length === 0) {
            return res.status(400).json({ message: "Name and members are required" });
        }

<<<<<<< HEAD
=======
        // Add creator to members and admins
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
        const allMembers = [...new Set([createdBy, ...members])];

        const group = new Group({
            name,
            description: description || "",
            members: allMembers,
            admins: [createdBy],
            createdBy,
        });

        await group.save();
        await group.populate("members", "name email avatar");

        res.status(201).json({ message: "Group created", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all groups for current user
export const getUserGroups = async (req, res) => {
    try {
        const userId = req.user.id;

        const groups = await Group.find({ members: userId })
            .populate("members", "name email avatar")
<<<<<<< HEAD
            .populate("admins", "name email avatar")
            .populate("createdBy", "name email")
            .populate("lastMessage.sender", "name")
            .sort({ "lastMessage.timestamp": -1, updatedAt: -1 });
=======
            .populate("createdBy", "name email");
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get group by ID
export const getGroupById = async (req, res) => {
    try {
        const { id } = req.params;

        const group = await Group.findById(id)
            .populate("members", "name email avatar")
<<<<<<< HEAD
            .populate("admins", "name email avatar")
            .populate("createdBy", "name email")
            .populate("lastMessage.sender", "name");
=======
            .populate("admins", "name email")
            .populate("createdBy", "name email");
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

<<<<<<< HEAD
// Update group info (name, description)
export const updateGroupInfo = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.admins.map(a => a.toString()).includes(userId)) {
            return res.status(403).json({ message: "Only admins can update group info" });
        }

        if (name) group.name = name;
        if (description !== undefined) group.description = description;

        await group.save();
        await group.populate("members", "name email avatar");

        res.json({ message: "Group updated", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update group settings
export const updateGroupSettings = async (req, res) => {
    try {
        const { id } = req.params;
        const { onlyAdminsCanMessage, approvalRequired } = req.body;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.admins.map(a => a.toString()).includes(userId)) {
            return res.status(403).json({ message: "Only admins can change settings" });
        }

        if (onlyAdminsCanMessage !== undefined) {
            group.settings.onlyAdminsCanMessage = onlyAdminsCanMessage;
        }
        if (approvalRequired !== undefined) {
            group.settings.approvalRequired = approvalRequired;
        }

        await group.save();
        res.json({ message: "Settings updated", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Upload group avatar
export const uploadGroupAvatar = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.admins.map(a => a.toString()).includes(userId)) {
            return res.status(403).json({ message: "Only admins can update avatar" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        group.avatar = `/uploads/${req.file.filename}`;
        await group.save();

        res.json({ message: "Avatar updated", avatar: group.avatar });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Make user admin
export const makeAdmin = async (req, res) => {
    try {
        const { id, userId: targetUserId } = req.params;
        const currentUserId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.admins.map(a => a.toString()).includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can make others admin" });
        }

        if (!group.members.map(m => m.toString()).includes(targetUserId)) {
            return res.status(400).json({ message: "User is not a member" });
        }

        if (group.admins.map(a => a.toString()).includes(targetUserId)) {
            return res.status(400).json({ message: "User is already an admin" });
        }

        group.admins.push(targetUserId);
        await group.save();
        await group.populate("admins", "name email avatar");

        res.json({ message: "User is now admin", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove admin
export const removeAdmin = async (req, res) => {
    try {
        const { id, userId: targetUserId } = req.params;
        const currentUserId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.createdBy.toString() !== currentUserId) {
            return res.status(403).json({ message: "Only creator can remove admins" });
        }

        if (targetUserId === group.createdBy.toString()) {
            return res.status(400).json({ message: "Cannot remove creator from admin" });
        }

        group.admins = group.admins.filter(a => a.toString() !== targetUserId);
        await group.save();

        res.json({ message: "Admin removed", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mute group for user
export const muteGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (!group.mutedBy.map(m => m.toString()).includes(userId)) {
            group.mutedBy.push(userId);
            await group.save();
        }

        res.json({ message: "Group muted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Unmute group for user
export const unmuteGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        group.mutedBy = group.mutedBy.filter(m => m.toString() !== userId);
        await group.save();

        res.json({ message: "Group unmuted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
// Add member to group
export const addMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        const currentUserId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

<<<<<<< HEAD
        if (!group.admins.map(a => a.toString()).includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can add members" });
        }

        if (group.members.map(m => m.toString()).includes(userId)) {
=======
        // Check if current user is admin
        if (!group.admins.includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can add members" });
        }

        if (group.members.includes(userId)) {
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
            return res.status(400).json({ message: "User already in group" });
        }

        group.members.push(userId);
        await group.save();
        await group.populate("members", "name email avatar");

        res.json({ message: "Member added", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove member from group
export const removeMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        const currentUserId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

<<<<<<< HEAD
        if (!group.admins.map(a => a.toString()).includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can remove members" });
        }

        if (userId === group.createdBy.toString()) {
            return res.status(400).json({ message: "Cannot remove group creator" });
        }

=======
        // Check if current user is admin
        if (!group.admins.includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can remove members" });
        }

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
        group.members = group.members.filter(m => m.toString() !== userId);
        group.admins = group.admins.filter(a => a.toString() !== userId);
        await group.save();

        res.json({ message: "Member removed", group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Leave group
export const leaveGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        group.members = group.members.filter(m => m.toString() !== userId);
        group.admins = group.admins.filter(a => a.toString() !== userId);

<<<<<<< HEAD
        if (group.createdBy.toString() === userId && group.members.length > 0) {
            group.admins.push(group.members[0]);
            group.createdBy = group.members[0];
        }

        if (group.members.length === 0) {
            await Group.findByIdAndDelete(id);
            return res.json({ message: "Group deleted (no members left)" });
=======
        // If creator leaves, assign new admin
        if (group.createdBy.toString() === userId && group.members.length > 0) {
            group.admins.push(group.members[0]);
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
        }

        await group.save();
        res.json({ message: "Left group successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete group
export const deleteGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await Group.findById(id);
        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        if (group.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Only creator can delete group" });
        }

<<<<<<< HEAD
        // Delete all group messages
        await Message.deleteMany({ groupId: id });
        await Group.findByIdAndDelete(id);

=======
        await Group.findByIdAndDelete(id);
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
        res.json({ message: "Group deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
