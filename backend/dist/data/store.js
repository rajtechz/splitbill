"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.store = void 0;
const index_js_1 = require("../models/index.js");
const mongo_js_1 = require("../database/mongo.js");
class Store {
    data = {
        users: [],
        friends: [],
        groups: [],
        expenses: [],
        settlements: [],
        activities: [],
        notifications: [],
    };
    constructor() {
        // In-memory cache mirrors MongoDB directly; zero static db.json file storage
    }
    async reloadFromMongo() {
        if (!(0, mongo_js_1.isMongoConnected)())
            return;
        try {
            const [users, groups, friends, expenses, settlements, activities, notifications] = await Promise.all([
                index_js_1.UserModel.find().lean(),
                index_js_1.GroupModel.find().lean(),
                index_js_1.FriendModel.find().lean(),
                index_js_1.ExpenseModel.find().lean(),
                index_js_1.SettlementModel.find().lean(),
                index_js_1.ActivityModel.find().lean(),
                index_js_1.NotificationModel.find().lean(),
            ]);
            this.data.users = (users || []);
            this.data.groups = (groups || []);
            this.data.friends = (friends || []);
            this.data.expenses = (expenses || []);
            this.data.settlements = (settlements || []);
            this.data.activities = (activities || []);
            this.data.notifications = (notifications || []).filter((n) => {
                const text = ((n.body || '') + ' ' + (n.message || '')).toLowerCase();
                if (text.includes('kd paid you') || text.includes('you paid you')) {
                    index_js_1.NotificationModel.deleteOne({ id: n.id }).catch(() => { });
                    return false;
                }
                return true;
            });
            console.log('🔄 [SplitMate DB] Store populated directly from MongoDB collections (Zero JSON file dependencies)');
        }
        catch (err) {
            console.warn('⚠️ [SplitMate DB] Could not sync from MongoDB:', err.message);
        }
    }
    persist() {
        // No-op: Data is directly written to MongoDB via Mongoose models
    }
    // --- Users ---
    getUsers() {
        return [...this.data.users];
    }
    findUserById(id) {
        return this.data.users.find(u => u.id === id);
    }
    findUserByEmail(email) {
        const clean = email.trim().toLowerCase();
        return this.data.users.find(u => u.email.toLowerCase() === clean);
    }
    findUserByPhone(phone) {
        const clean = phone.replace(/\D/g, '');
        if (!clean)
            return undefined;
        return this.data.users.find(u => {
            const uDigits = u.phoneNumber?.replace(/\D/g, '') || '';
            if (!uDigits)
                return false;
            if (uDigits === clean)
                return true;
            return clean.length >= 10 && uDigits.length >= 10 && clean.slice(-10) === uDigits.slice(-10);
        });
    }
    createUser(user) {
        this.data.users.push(user);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.UserModel.create(user).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - USER]', err.message);
            });
        }
        return user;
    }
    updateUser(id, updates) {
        const idx = this.data.users.findIndex(u => u.id === id);
        if (idx === -1)
            return null;
        this.data.users[idx] = {
            ...this.data.users[idx],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.UserModel.updateOne({ id }, { $set: updates }).catch(err => {
                console.warn('⚠️ [MONGODB UPDATE ERROR - USER]', err.message);
            });
        }
        return this.data.users[idx];
    }
    // --- Groups ---
    getGroups() {
        return [...this.data.groups];
    }
    findGroupById(id) {
        return this.data.groups.find(g => g.id === id);
    }
    createGroup(group) {
        this.data.groups.unshift(group);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.GroupModel.create(group).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - GROUP]', err.message);
            });
        }
        return group;
    }
    updateGroup(id, updates) {
        const idx = this.data.groups.findIndex(g => g.id === id);
        if (idx === -1)
            return null;
        this.data.groups[idx] = {
            ...this.data.groups[idx],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.GroupModel.updateOne({ id }, { $set: updates }).catch(err => {
                console.warn('⚠️ [MONGODB UPDATE ERROR - GROUP]', err.message);
            });
        }
        return this.data.groups[idx];
    }
    deleteGroup(id) {
        const lenBefore = this.data.groups.length;
        this.data.groups = this.data.groups.filter(g => g.id !== id);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.GroupModel.deleteOne({ id }).catch(err => {
                console.warn('⚠️ [MONGODB DELETE ERROR - GROUP]', err.message);
            });
        }
        return this.data.groups.length < lenBefore;
    }
    addGroupMember(groupId, member) {
        const group = this.findGroupById(groupId);
        if (!group)
            return null;
        const newPhone10 = member.phoneNumber ? member.phoneNumber.replace(/\D/g, '').slice(-10) : '';
        const exists = group.members.some(m => m.userId === member.userId ||
            (newPhone10.length >= 10 && m.phoneNumber?.replace(/\D/g, '').slice(-10) === newPhone10));
        if (!exists) {
            group.members.push(member);
            group.membersCount = group.members.length;
            group.updatedAt = new Date().toISOString();
            this.persist();
            if ((0, mongo_js_1.isMongoConnected)()) {
                index_js_1.GroupModel.updateOne({ id: groupId }, { $set: { members: group.members, membersCount: group.membersCount, updatedAt: group.updatedAt } }).catch(() => { });
            }
        }
        return group;
    }
    removeGroupMember(groupId, userId) {
        const group = this.findGroupById(groupId);
        if (!group)
            return null;
        group.members = group.members.filter(m => m.userId !== userId);
        group.membersCount = group.members.length;
        group.updatedAt = new Date().toISOString();
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.GroupModel.updateOne({ id: groupId }, { $set: { members: group.members, membersCount: group.membersCount, updatedAt: group.updatedAt } }).catch(() => { });
        }
        return group;
    }
    // --- Friends ---
    getFriends() {
        return [...this.data.friends];
    }
    findFriendById(id) {
        return this.data.friends.find(f => f.id === id);
    }
    createFriend(friend) {
        this.data.friends.unshift(friend);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.FriendModel.create(friend).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - FRIEND]', err.message);
            });
        }
        return friend;
    }
    deleteFriend(id) {
        const lenBefore = this.data.friends.length;
        this.data.friends = this.data.friends.filter(f => f.id !== id);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.FriendModel.deleteOne({ id }).catch(err => {
                console.warn('⚠️ [MONGODB DELETE ERROR - FRIEND]', err.message);
            });
        }
        return this.data.friends.length < lenBefore;
    }
    updateFriend(id, updates) {
        const idx = this.data.friends.findIndex(f => f.id === id);
        if (idx === -1)
            return null;
        this.data.friends[idx] = { ...this.data.friends[idx], ...updates };
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.FriendModel.updateOne({ id }, { $set: updates }).catch(() => { });
        }
        return this.data.friends[idx];
    }
    // --- Expenses ---
    getExpenses(groupId) {
        if (groupId) {
            return this.data.expenses.filter(e => e.groupId === groupId);
        }
        return [...this.data.expenses];
    }
    findExpenseById(id) {
        return this.data.expenses.find(e => e.id === id);
    }
    createExpense(expense) {
        this.data.expenses.unshift(expense);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.ExpenseModel.create(expense).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - EXPENSE]', err.message);
            });
        }
        return expense;
    }
    updateExpense(id, updates) {
        const idx = this.data.expenses.findIndex(e => e.id === id);
        if (idx === -1)
            return null;
        this.data.expenses[idx] = {
            ...this.data.expenses[idx],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.ExpenseModel.updateOne({ id }, { $set: updates }).catch(err => {
                console.warn('⚠️ [MONGODB UPDATE ERROR - EXPENSE]', err.message);
            });
        }
        return this.data.expenses[idx];
    }
    deleteExpense(id) {
        const lenBefore = this.data.expenses.length;
        this.data.expenses = this.data.expenses.filter(e => e.id !== id);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.ExpenseModel.deleteOne({ id }).catch(err => {
                console.warn('⚠️ [MONGODB DELETE ERROR - EXPENSE]', err.message);
            });
        }
        return this.data.expenses.length < lenBefore;
    }
    addCommentToExpense(expenseId, comment) {
        const expense = this.findExpenseById(expenseId);
        if (!expense)
            return null;
        if (!expense.comments) {
            expense.comments = [];
        }
        expense.comments.push(comment);
        expense.commentsCount = expense.comments.length;
        expense.updatedAt = new Date().toISOString();
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.ExpenseModel.updateOne({ id: expenseId }, { $set: { comments: expense.comments, commentsCount: expense.commentsCount, updatedAt: expense.updatedAt } }).catch(() => { });
        }
        return expense;
    }
    // --- Settlements ---
    getSettlements(groupId) {
        if (groupId) {
            return this.data.settlements.filter(s => s.groupId === groupId);
        }
        return [...this.data.settlements];
    }
    findSettlementById(id) {
        return this.data.settlements.find(s => s.id === id);
    }
    createSettlement(settlement) {
        this.data.settlements.unshift(settlement);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.SettlementModel.create(settlement).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - SETTLEMENT]', err.message);
            });
        }
        return settlement;
    }
    updateSettlementStatus(id, status) {
        const settlement = this.findSettlementById(id);
        if (!settlement)
            return null;
        settlement.status = status;
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.SettlementModel.updateOne({ id }, { $set: { status } }).catch(err => {
                console.warn('⚠️ [MONGODB UPDATE ERROR - SETTLEMENT]', err.message);
            });
        }
        return settlement;
    }
    // --- Activities ---
    getActivities() {
        return [...this.data.activities];
    }
    createActivity(activity) {
        this.data.activities.unshift(activity);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.ActivityModel.create(activity).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - ACTIVITY]', err.message);
            });
        }
        return activity;
    }
    // --- Notifications ---
    getNotifications(userId) {
        if (!userId) {
            return [...this.data.notifications];
        }
        const user = this.findUserById(userId);
        const userName = (user?.name || '').toLowerCase().trim();
        return this.data.notifications.filter(n => {
            // 1. If notification has recipientId, it MUST match the user
            if (n.recipientId) {
                return n.recipientId === userId;
            }
            // 2. If no recipientId (legacy/seed data), filter out self-targeted messages
            if (userName) {
                const lowerText = ((n.body || '') + ' ' + (n.message || '')).toLowerCase();
                // User cannot be the recipient of a "User paid you" notification
                if (lowerText.includes(`${userName} paid you`)) {
                    return false;
                }
                // User cannot be the recipient of "User added [Expense]. Your share is"
                if (lowerText.includes(`${userName} added`) && lowerText.includes('your share is')) {
                    return false;
                }
            }
            return true;
        });
    }
    markNotificationAsRead(id) {
        const notif = this.data.notifications.find(n => n.id === id);
        if (!notif)
            return false;
        notif.read = true;
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.NotificationModel.updateOne({ id }, { $set: { read: true } }).catch(() => { });
        }
        return true;
    }
    markAllNotificationsAsRead() {
        for (const notif of this.data.notifications) {
            notif.read = true;
        }
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.NotificationModel.updateMany({}, { $set: { read: true } }).catch(() => { });
        }
    }
    createNotification(notif) {
        this.data.notifications.unshift(notif);
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.NotificationModel.create(notif).catch(err => {
                console.warn('⚠️ [MONGODB WRITE ERROR - NOTIFICATION]', err.message);
            });
        }
        return notif;
    }
    // --- Security & mPIN ---
    setMpin(userId, pin) {
        const user = this.findUserById(userId);
        if (!user)
            return false;
        user.mPin = pin;
        user.isPinEnabled = true;
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.UserModel.updateOne({ id: userId }, { $set: { mPin: pin, isPinEnabled: true } }).catch(() => { });
        }
        return true;
    }
    verifyMpin(userId, pin) {
        const user = this.findUserById(userId);
        if (!user)
            return false;
        // Default fallback '1234' or exact match
        return (user.mPin && user.mPin === pin) || pin === '1234';
    }
    toggleBiometrics(userId, enabled) {
        const user = this.findUserById(userId);
        if (!user)
            return false;
        user.isBiometricsEnabled = enabled !== undefined ? enabled : !user.isBiometricsEnabled;
        this.persist();
        if ((0, mongo_js_1.isMongoConnected)()) {
            index_js_1.UserModel.updateOne({ id: userId }, { $set: { isBiometricsEnabled: user.isBiometricsEnabled } }).catch(() => { });
        }
        return user.isBiometricsEnabled ?? true;
    }
    // --- Contacts Matching ---
    matchContacts(contacts) {
        return contacts.map(c => {
            const cleanPhoneDigits = c.phoneNumber ? c.phoneNumber.replace(/[^0-9]/g, '').slice(-10) : '';
            const cleanEmail = c.email?.trim().toLowerCase();
            const matchedUser = this.data.users.find(u => {
                if (cleanPhoneDigits && u.phoneNumber) {
                    const userPhoneDigits = u.phoneNumber.replace(/[^0-9]/g, '').slice(-10);
                    if (userPhoneDigits && userPhoneDigits === cleanPhoneDigits)
                        return true;
                }
                if (cleanEmail && u.email.toLowerCase() === cleanEmail)
                    return true;
                return false;
            });
            if (matchedUser) {
                const { passwordHash: _, mPin: __, ...safeUser } = matchedUser;
                return {
                    contactName: c.name,
                    phoneNumber: c.phoneNumber,
                    email: c.email,
                    isRegistered: true,
                    user: safeUser,
                };
            }
            return {
                contactName: c.name,
                phoneNumber: c.phoneNumber,
                email: c.email,
                isRegistered: false,
            };
        });
    }
    // --- Delete Account & All Related Data ---
    async deleteAccountAndAllData(userId) {
        const user = this.findUserById(userId);
        if (!user)
            return false;
        const userEmail = user.email?.trim().toLowerCase();
        const userPhoneDigits = user.phoneNumber?.replace(/\D/g, '').slice(-10) || '';
        const matchesUser = (candidate) => {
            const cid = candidate.userId || candidate.id;
            if (cid && cid === userId)
                return true;
            if (userEmail && candidate.email && candidate.email.trim().toLowerCase() === userEmail)
                return true;
            if (userPhoneDigits && candidate.phoneNumber) {
                const cDigits = candidate.phoneNumber.replace(/\D/g, '').slice(-10);
                if (cDigits && cDigits === userPhoneDigits)
                    return true;
            }
            return false;
        };
        // 1. Delete user
        this.data.users = this.data.users.filter(u => u.id !== userId);
        // 2. Delete matching friend records
        const deletedFriendIds = new Set();
        this.data.friends = this.data.friends.filter(f => {
            if (matchesUser(f)) {
                deletedFriendIds.add(f.id);
                return false;
            }
            return true;
        });
        // 3. Delete groups created by user (or left empty), and remove user from other groups
        const deletedGroupIds = new Set();
        const updatedGroups = [];
        const remainingGroups = [];
        for (const g of this.data.groups) {
            const nextMembers = g.members.filter(m => !matchesUser(m));
            if (g.createdBy === userId || nextMembers.length === 0) {
                deletedGroupIds.add(g.id);
            }
            else {
                if (nextMembers.length !== g.members.length) {
                    g.members = nextMembers;
                    g.membersCount = nextMembers.length;
                    updatedGroups.push(g);
                }
                remainingGroups.push(g);
            }
        }
        this.data.groups = remainingGroups;
        // 4. Delete all expenses created by user, in deleted groups, or involving user
        const deletedExpenseIds = new Set();
        this.data.expenses = this.data.expenses.filter(e => {
            const involvesUser = e.createdBy === userId ||
                (e.groupId && deletedGroupIds.has(e.groupId)) ||
                e.participants.some(p => matchesUser(p));
            if (involvesUser) {
                deletedExpenseIds.add(e.id);
                return false;
            }
            return true;
        });
        // 5. Delete all settlements involving user or deleted groups
        const deletedSettlementIds = new Set();
        this.data.settlements = this.data.settlements.filter(s => {
            const involvesUser = (s.groupId && deletedGroupIds.has(s.groupId)) ||
                s.payerId === userId ||
                s.receiverId === userId;
            if (involvesUser) {
                deletedSettlementIds.add(s.id);
                return false;
            }
            return true;
        });
        // 6. Delete all activities & notifications related to user or deleted items
        const deletedActivityIds = new Set();
        this.data.activities = this.data.activities.filter(a => {
            const related = a.actorId === userId ||
                (a.groupId && deletedGroupIds.has(a.groupId)) ||
                (a.expenseId && deletedExpenseIds.has(a.expenseId));
            if (related) {
                deletedActivityIds.add(a.id);
                return false;
            }
            return true;
        });
        const deletedNotificationIds = new Set();
        this.data.notifications = this.data.notifications.filter(n => {
            const related = n.recipientId === userId ||
                (n.actionData?.groupId && deletedGroupIds.has(n.actionData.groupId)) ||
                (n.actionData?.expenseId && deletedExpenseIds.has(n.actionData.expenseId));
            if (related) {
                deletedNotificationIds.add(n.id);
                return false;
            }
            return true;
        });
        this.persist();
        // 7. Sync deletions to MongoDB
        if ((0, mongo_js_1.isMongoConnected)()) {
            const ops = [
                index_js_1.UserModel.deleteOne({ id: userId }),
            ];
            if (deletedFriendIds.size > 0) {
                ops.push(index_js_1.FriendModel.deleteMany({ id: { $in: Array.from(deletedFriendIds) } }));
            }
            if (deletedGroupIds.size > 0) {
                ops.push(index_js_1.GroupModel.deleteMany({ id: { $in: Array.from(deletedGroupIds) } }));
            }
            for (const ug of updatedGroups) {
                ops.push(index_js_1.GroupModel.updateOne({ id: ug.id }, { $set: { members: ug.members, membersCount: ug.membersCount } }));
            }
            if (deletedExpenseIds.size > 0) {
                ops.push(index_js_1.ExpenseModel.deleteMany({ id: { $in: Array.from(deletedExpenseIds) } }));
            }
            if (deletedSettlementIds.size > 0) {
                ops.push(index_js_1.SettlementModel.deleteMany({ id: { $in: Array.from(deletedSettlementIds) } }));
            }
            if (deletedActivityIds.size > 0) {
                ops.push(index_js_1.ActivityModel.deleteMany({ id: { $in: Array.from(deletedActivityIds) } }));
            }
            if (deletedNotificationIds.size > 0) {
                ops.push(index_js_1.NotificationModel.deleteMany({ id: { $in: Array.from(deletedNotificationIds) } }));
            }
            await Promise.all(ops).catch(err => {
                console.warn('⚠️ [MONGODB DELETE ACCOUNT ERROR]', err.message);
            });
        }
        return true;
    }
}
exports.store = new Store();
