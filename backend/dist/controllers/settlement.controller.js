"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectSettlement = exports.confirmSettlement = exports.recordSettlement = exports.getSettlements = void 0;
const store_js_1 = require("../data/store.js");
const response_js_1 = require("../utils/response.js");
const balance_service_js_1 = require("../services/balance.service.js");
const index_js_1 = require("../services/providers/index.js");
const resolveRegisteredUserId = (rawId, fallbackName) => {
    if (!rawId)
        return rawId;
    if (store_js_1.store.findUserById(rawId))
        return rawId;
    const friend = store_js_1.store.getFriends().find(f => f.id === rawId || f.userId === rawId);
    if (friend) {
        const matched = (friend.email ? store_js_1.store.findUserByEmail(friend.email) : undefined) ||
            (friend.phoneNumber ? store_js_1.store.findUserByPhone(friend.phoneNumber) : undefined);
        if (matched)
            return matched.id;
    }
    if (fallbackName) {
        const cleanName = fallbackName.trim().toLowerCase();
        const byName = store_js_1.store.getUsers().find(u => u.name.trim().toLowerCase() === cleanName);
        if (byName)
            return byName.id;
    }
    return rawId;
};
const getSettlements = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const currentUser = store_js_1.store.findUserById(currentUserId);
    const { groupId } = req.query;
    const allSettlements = store_js_1.store.getSettlements(groupId);
    const userSettlements = allSettlements.filter(s => {
        if (s.payerId === currentUserId || s.receiverId === currentUserId)
            return true;
        const resolvedPayer = resolveRegisteredUserId(s.payerId, s.payerName);
        const resolvedReceiver = resolveRegisteredUserId(s.receiverId, s.receiverName);
        if (resolvedPayer === currentUserId || resolvedReceiver === currentUserId)
            return true;
        if (currentUser?.name) {
            const myName = currentUser.name.trim().toLowerCase();
            if (s.payerName?.trim().toLowerCase() === myName ||
                s.receiverName?.trim().toLowerCase() === myName) {
                return true;
            }
        }
        return false;
    });
    return (0, response_js_1.sendSuccess)(res, userSettlements);
};
exports.getSettlements = getSettlements;
const recordSettlement = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const data = req.body;
    if (!data.payerId || !data.receiverId || !data.amount) {
        return (0, response_js_1.sendError)(res, 'Payer, receiver, and amount are required', 400, 'VALIDATION_ERROR');
    }
    const hasProof = (typeof data.receiptBase64 === 'string' && data.receiptBase64.trim().length > 0) ||
        (typeof data.receiptUri === 'string' && data.receiptUri.trim().length > 0);
    if (!hasProof) {
        return (0, response_js_1.sendError)(res, 'Payment proof (screenshot, photo, PDF, or document) is mandatory to clear any debt', 400, 'PAYMENT_PROOF_REQUIRED');
    }
    let storedReceiptUri = data.receiptUri;
    if (typeof data.receiptBase64 === 'string' && data.receiptBase64.trim().length > 0) {
        storedReceiptUri = await index_js_1.storageProvider.uploadBase64(data.receiptBase64, `settlement_proof_${currentUserId}`, {
            mimeType: data.receiptMimeType,
            fileName: data.receiptFileName,
        });
    }
    const group = data.groupId ? store_js_1.store.findGroupById(data.groupId) : undefined;
    const resolvedPayerId = resolveRegisteredUserId(data.payerId, data.payerName);
    const resolvedReceiverId = resolveRegisteredUserId(data.receiverId, data.receiverName);
    const newSettlement = {
        id: `set_${Date.now()}`,
        groupId: data.groupId || null,
        groupName: data.groupName || group?.name,
        payerId: resolvedPayerId,
        payerName: data.payerName,
        receiverId: resolvedReceiverId,
        receiverName: data.receiverName,
        amount: Number(data.amount),
        currency: data.currency || group?.currency || req.user?.defaultCurrency || 'INR',
        date: data.date || new Date().toISOString(),
        paymentMethod: data.paymentMethod || 'UPI',
        status: data.status || 'CONFIRMED',
        referenceNumber: data.referenceNumber,
        notes: data.notes,
        receiptUri: storedReceiptUri,
        receiptFileName: data.receiptFileName,
        receiptMimeType: data.receiptMimeType,
        createdAt: new Date().toISOString(),
    };
    store_js_1.store.createSettlement(newSettlement);
    (0, balance_service_js_1.recalculateBalances)(currentUserId);
    // Send push notification ONLY to payment receiver (never to the payer themselves)
    const isPayerTheReceiver = newSettlement.receiverId === currentUserId ||
        (req.user?.name && newSettlement.receiverName.toLowerCase().trim() === req.user.name.toLowerCase().trim());
    if (!isPayerTheReceiver) {
        index_js_1.notificationProvider.sendPush({
            userId: newSettlement.receiverId,
            type: 'payment_received',
            title: 'Payment Received!',
            body: `${newSettlement.payerName} paid you ${newSettlement.currency} ${newSettlement.amount.toLocaleString()} via ${newSettlement.paymentMethod}`,
            actionData: { settlementId: newSettlement.id, groupId: newSettlement.groupId || '' },
        });
    }
    // Log activity
    store_js_1.store.createActivity({
        id: `act_${Date.now()}`,
        type: 'settlement_recorded',
        actorId: currentUserId,
        actorName: req.user?.name || 'Alex Johnson',
        title: 'Payment recorded',
        description: `${newSettlement.payerName} paid ${newSettlement.receiverName} ${newSettlement.currency} ${newSettlement.amount}`,
        timestamp: new Date().toISOString(),
        amount: newSettlement.amount,
        currency: newSettlement.currency,
        groupId: newSettlement.groupId || undefined,
    });
    return (0, response_js_1.sendSuccess)(res, newSettlement, 'Settlement recorded successfully', 201);
};
exports.recordSettlement = recordSettlement;
const confirmSettlement = async (req, res) => {
    const { id } = req.params;
    const updated = store_js_1.store.updateSettlementStatus(id, 'CONFIRMED');
    if (!updated) {
        return (0, response_js_1.sendError)(res, `Settlement ${id} not found`, 404, 'SETTLEMENT_NOT_FOUND');
    }
    (0, balance_service_js_1.recalculateBalances)(req.user?.id || 'usr_me');
    // Log activity
    store_js_1.store.createActivity({
        id: `act_${Date.now()}`,
        type: 'settlement_confirmed',
        actorId: req.user?.id || 'usr_me',
        actorName: req.user?.name || 'Alex Johnson',
        title: 'Payment confirmed',
        description: `${updated.payerName} paid ${updated.receiverName} ${updated.currency} ${updated.amount}`,
        timestamp: new Date().toISOString(),
        amount: updated.amount,
        currency: updated.currency,
        groupId: updated.groupId || undefined,
    });
    return (0, response_js_1.sendSuccess)(res, updated, 'Settlement confirmed successfully');
};
exports.confirmSettlement = confirmSettlement;
const rejectSettlement = async (req, res) => {
    const { id } = req.params;
    const updated = store_js_1.store.updateSettlementStatus(id, 'REJECTED');
    if (!updated) {
        return (0, response_js_1.sendError)(res, `Settlement ${id} not found`, 404, 'SETTLEMENT_NOT_FOUND');
    }
    (0, balance_service_js_1.recalculateBalances)(req.user?.id || 'usr_me');
    return (0, response_js_1.sendSuccess)(res, updated, 'Settlement rejected');
};
exports.rejectSettlement = rejectSettlement;
