"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeMember = exports.addMember = exports.deleteGroup = exports.updateGroup = exports.createGroup = exports.getGroupById = exports.getGroups = void 0;
const store_js_1 = require("../data/store.js");
const response_js_1 = require("../utils/response.js");
const balance_service_js_1 = require("../services/balance.service.js");
const normalizePhone10 = (phone) => {
    if (!phone)
        return '';
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : digits;
};
const isUserInGroup = (group, userId) => {
    if (group.createdBy === userId)
        return true;
    const currentUser = store_js_1.store.findUserById(userId);
    const currentEmail = currentUser?.email?.trim().toLowerCase();
    const currentPhone = normalizePhone10(currentUser?.phoneNumber);
    const friends = store_js_1.store.getFriends();
    return group.members.some(m => {
        if (m.userId === userId)
            return true;
        if (currentEmail && m.email && m.email.trim().toLowerCase() === currentEmail) {
            return true;
        }
        if (currentPhone || currentEmail) {
            const matchedFriend = friends.find(f => f.id === m.userId || f.userId === m.userId);
            if (matchedFriend) {
                if (currentEmail &&
                    matchedFriend.email &&
                    matchedFriend.email.trim().toLowerCase() === currentEmail) {
                    return true;
                }
                if (currentPhone &&
                    normalizePhone10(matchedFriend.phoneNumber) === currentPhone) {
                    return true;
                }
            }
        }
        return false;
    });
};
const getGroups = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    (0, balance_service_js_1.recalculateBalances)(currentUserId);
    const groups = store_js_1.store.getGroups().filter(g => isUserInGroup(g, currentUserId));
    return (0, response_js_1.sendSuccess)(res, groups);
};
exports.getGroups = getGroups;
const getGroupById = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { id } = req.params;
    (0, balance_service_js_1.recalculateBalances)(currentUserId);
    const group = store_js_1.store.findGroupById(id);
    if (!group || !isUserInGroup(group, currentUserId)) {
        return (0, response_js_1.sendError)(res, `Group ${id} not found`, 404, 'GROUP_NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, group);
};
exports.getGroupById = getGroupById;
const createGroup = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { name, description, category, currency, members } = req.body;
    if (!name) {
        return (0, response_js_1.sendError)(res, 'Group name is required', 400, 'VALIDATION_ERROR');
    }
    const initialMembers = members && members.length > 0
        ? members.map((m) => ({
            userId: m.userId,
            name: m.name,
            email: m.email || '',
            avatarUrl: m.avatarUrl,
            role: m.role || 'member',
            joinedAt: m.joinedAt || new Date().toISOString(),
            netBalance: 0,
        }))
        : [
            {
                userId: currentUserId,
                name: req.user?.name || 'Alex Johnson',
                email: req.user?.email || 'alex@example.com',
                avatarUrl: req.user?.avatarUrl,
                role: 'admin',
                joinedAt: new Date().toISOString(),
                netBalance: 0,
            },
        ];
    const newGroup = {
        id: `grp_${Date.now()}`,
        name: name.trim(),
        description: description ? description.trim() : undefined,
        category: category || 'Trip',
        currency: currency || req.user?.defaultCurrency || 'INR',
        createdBy: currentUserId,
        createdAt: new Date().toISOString(),
        membersCount: initialMembers.length,
        totalSpending: 0,
        userBalance: 0,
        members: initialMembers,
    };
    store_js_1.store.createGroup(newGroup);
    // Log activity
    store_js_1.store.createActivity({
        id: `act_${Date.now()}`,
        type: 'group_created',
        actorId: currentUserId,
        actorName: req.user?.name || 'Alex Johnson',
        title: `Created group "${newGroup.name}"`,
        description: `${initialMembers.length} members joined`,
        timestamp: new Date().toISOString(),
        groupId: newGroup.id,
    });
    return (0, response_js_1.sendSuccess)(res, newGroup, 'Group created successfully', 201);
};
exports.createGroup = createGroup;
const updateGroup = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const updated = store_js_1.store.updateGroup(id, updates);
    if (!updated) {
        return (0, response_js_1.sendError)(res, `Group ${id} not found`, 404, 'GROUP_NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, updated, 'Group updated successfully');
};
exports.updateGroup = updateGroup;
const deleteGroup = async (req, res) => {
    const { id } = req.params;
    const success = store_js_1.store.deleteGroup(id);
    if (!success) {
        return (0, response_js_1.sendError)(res, `Group ${id} not found`, 404, 'GROUP_NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, { deleted: true }, 'Group deleted successfully');
};
exports.deleteGroup = deleteGroup;
const addMember = async (req, res) => {
    const { id } = req.params;
    const memberData = req.body;
    if (!memberData.userId || !memberData.name) {
        return (0, response_js_1.sendError)(res, 'Member userId and name are required', 400, 'VALIDATION_ERROR');
    }
    // Resolve real registered user if memberData was a friend/contact reference
    let resolvedUserId = memberData.userId;
    let resolvedEmail = memberData.email || '';
    const friendRecord = store_js_1.store
        .getFriends()
        .find(f => f.id === memberData.userId || f.userId === memberData.userId);
    const matchedUser = store_js_1.store.findUserById(memberData.userId) ||
        (resolvedEmail ? store_js_1.store.findUserByEmail(resolvedEmail) : undefined) ||
        (friendRecord?.email ? store_js_1.store.findUserByEmail(friendRecord.email) : undefined) ||
        (friendRecord?.phoneNumber ? store_js_1.store.findUserByPhone(friendRecord.phoneNumber) : undefined);
    if (matchedUser) {
        resolvedUserId = matchedUser.id;
        resolvedEmail = resolvedEmail || matchedUser.email || '';
    }
    const member = {
        userId: resolvedUserId,
        name: memberData.name,
        email: resolvedEmail,
        avatarUrl: memberData.avatarUrl || matchedUser?.avatarUrl,
        role: memberData.role || 'member',
        joinedAt: new Date().toISOString(),
        netBalance: 0,
    };
    const updated = store_js_1.store.addGroupMember(id, member);
    if (!updated) {
        return (0, response_js_1.sendError)(res, `Group ${id} not found`, 404, 'GROUP_NOT_FOUND');
    }
    // Log activity
    store_js_1.store.createActivity({
        id: `act_${Date.now()}`,
        type: 'member_added',
        actorId: req.user?.id || 'usr_me',
        actorName: req.user?.name || 'Alex Johnson',
        title: `Added ${member.name} to "${updated.name}"`,
        description: `New member joined`,
        timestamp: new Date().toISOString(),
        groupId: id,
    });
    return (0, response_js_1.sendSuccess)(res, updated, 'Member added successfully');
};
exports.addMember = addMember;
const removeMember = async (req, res) => {
    const { id, userId } = req.params;
    const updated = store_js_1.store.removeGroupMember(id, userId);
    if (!updated) {
        return (0, response_js_1.sendError)(res, `Group ${id} not found`, 404, 'GROUP_NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, updated, 'Member removed successfully');
};
exports.removeMember = removeMember;
