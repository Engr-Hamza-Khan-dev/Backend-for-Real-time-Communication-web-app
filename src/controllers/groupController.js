import Group from "../models/Group.js";
import User from "../models/User.js";

// Create a group
export const createGroup = async (req, res) => {
    try {
        const { name, description, members } = req.body;
        const createdBy = req.user.id;

        if (!name || !members || members.length === 0) {
            return res.status(400).json({ message: "Name and members are required" });
        }

        // Add creator to members and admins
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
            .populate("createdBy", "name email");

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
            .populate("admins", "name email")
            .populate("createdBy", "name email");

        if (!group) {
            return res.status(404).json({ message: "Group not found" });
        }

        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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

        // Check if current user is admin
        if (!group.admins.includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can add members" });
        }

        if (group.members.includes(userId)) {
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

        // Check if current user is admin
        if (!group.admins.includes(currentUserId)) {
            return res.status(403).json({ message: "Only admins can remove members" });
        }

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

        // If creator leaves, assign new admin
        if (group.createdBy.toString() === userId && group.members.length > 0) {
            group.admins.push(group.members[0]);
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

        await Group.findByIdAndDelete(id);
        res.json({ message: "Group deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
