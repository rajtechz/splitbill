"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeFriend = exports.addFriend = exports.getFriends = void 0;
const store_js_1 = require("../data/store.js");
const response_js_1 = require("../utils/response.js");
const balance_service_js_1 = require("../services/balance.service.js");
const visibility_js_1 = require("../utils/visibility.js");
const getFriends = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    (0, balance_service_js_1.recalculateBalances)(currentUserId);
    const userGroups = store_js_1.store.getGroups().filter(g => (0, visibility_js_1.isUserInGroup)(g, currentUserId));
    const userExpenses = store_js_1.store.getExpenses().filter(e => (0, visibility_js_1.isUserInExpense)(e, currentUserId));
    const userSettlements = store_js_1.store
        .getSettlements()
        .filter(s => s.payerId === currentUserId || s.receiverId === currentUserId);
    const friends = store_js_1.store.getFriends().filter(f => {
        if (f.ownerId === currentUserId)
            return true;
        if (userGroups.some(g => g.members.some(m => (0, visibility_js_1.isIdentityMatch)(m, f.userId) || m.userId === f.userId))) {
            return true;
        }
        if (userExpenses.some(e => e.participants.some(p => (0, visibility_js_1.isIdentityMatch)(p, f.userId) || p.userId === f.userId))) {
            return true;
        }
        if (userSettlements.some(s => s.payerId === f.userId || s.receiverId === f.userId)) {
            return true;
        }
        return false;
    });
    return (0, response_js_1.sendSuccess)(res, friends);
};
exports.getFriends = getFriends;
const addFriend = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { name, email, phoneNumber, upiId, avatarUrl } = req.body;
    if (!name || (!email && !phoneNumber)) {
        return (0, response_js_1.sendError)(res, 'Name and either email or phone are required', 400, 'VALIDATION_ERROR');
    }
    const cleanPhone10 = phoneNumber ? phoneNumber.replace(/\D/g, '').slice(-10) : '';
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const existingFriend = store_js_1.store.getFriends().find(f => {
        if (f.ownerId && f.ownerId !== currentUserId)
            return false;
        if (cleanPhone10 && f.phoneNumber?.replace(/\D/g, '').slice(-10) === cleanPhone10)
            return true;
        if (cleanEmail && f.email?.trim().toLowerCase() === cleanEmail)
            return true;
        return false;
    });
    if (existingFriend) {
        return (0, response_js_1.sendSuccess)(res, existingFriend, 'Friend already exists');
    }
    const matchedUser = (phoneNumber ? store_js_1.store.findUserByPhone(phoneNumber) : undefined) ||
        (email ? store_js_1.store.findUserByEmail(email) : undefined);
    const newFriend = {
        id: `f_${Date.now()}`,
        userId: matchedUser?.id || `usr_${Date.now()}`,
        ownerId: currentUserId,
        name: name.trim(),
        email: (email || matchedUser?.email || `${Date.now()}@splitmate.app`).trim().toLowerCase(),
        phoneNumber: phoneNumber || matchedUser?.phoneNumber,
        upiId: upiId || matchedUser?.upiId,
        avatarUrl: avatarUrl || matchedUser?.avatarUrl,
        netBalance: 0,
        createdAt: new Date().toISOString(),
    };
    store_js_1.store.createFriend(newFriend);
    return (0, response_js_1.sendSuccess)(res, newFriend, 'Friend added successfully', 201);
};
exports.addFriend = addFriend;
const removeFriend = async (req, res) => {
    const { id } = req.params;
    const success = store_js_1.store.deleteFriend(id);
    if (!success) {
        return (0, response_js_1.sendError)(res, `Friend ${id} not found`, 404, 'FRIEND_NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, { deleted: true }, 'Friend removed successfully');
};
exports.removeFriend = removeFriend;
