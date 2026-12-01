"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getActivities = void 0;
const store_js_1 = require("../data/store.js");
const response_js_1 = require("../utils/response.js");
const visibility_js_1 = require("../utils/visibility.js");
const getActivities = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const activities = store_js_1.store.getActivities().filter(act => {
        if (act.actorId === currentUserId)
            return true;
        if (act.expenseId) {
            const exp = store_js_1.store.findExpenseById(act.expenseId);
            if (exp && (0, visibility_js_1.isUserInExpense)(exp, currentUserId))
                return true;
        }
        if (act.groupId) {
            const grp = store_js_1.store.findGroupById(act.groupId);
            if (grp && (0, visibility_js_1.isUserInGroup)(grp, currentUserId))
                return true;
        }
        return false;
    });
    return (0, response_js_1.sendSuccess)(res, activities);
};
exports.getActivities = getActivities;
