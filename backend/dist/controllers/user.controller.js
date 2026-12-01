"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyReferral = exports.getReferralInfo = exports.deleteAccount = exports.getUserById = exports.updateLocationCurrency = exports.syncContacts = exports.uploadAvatar = exports.updateMe = exports.getMe = void 0;
const store_js_1 = require("../data/store.js");
const response_js_1 = require("../utils/response.js");
const index_js_1 = require("../services/providers/index.js");
const referral_service_js_1 = require("../services/referral.service.js");
const getMe = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const rawUser = store_js_1.store.findUserById(currentUserId) || req.user;
    if (!rawUser) {
        return (0, response_js_1.sendError)(res, 'User session not found', 404, 'NOT_FOUND');
    }
    const user = (0, referral_service_js_1.ensureUserReferralCode)((0, referral_service_js_1.syncSubscriptionStatus)(rawUser));
    const { passwordHash: _, mPin: __, ...safeUser } = user;
    return (0, response_js_1.sendSuccess)(res, safeUser);
};
exports.getMe = getMe;
const updateMe = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { name, phoneNumber, upiId, avatarUrl, defaultCurrency, country } = req.body;
    if (phoneNumber) {
        const existingPhoneOwner = store_js_1.store.findUserByPhone(phoneNumber);
        if (existingPhoneOwner && existingPhoneOwner.id !== currentUserId) {
            return (0, response_js_1.sendError)(res, 'This mobile number is already linked to another account.', 409, 'PHONE_EXISTS');
        }
    }
    const updated = store_js_1.store.updateUser(currentUserId, {
        ...(name ? { name } : {}),
        ...(phoneNumber !== undefined ? { phoneNumber } : {}),
        ...(upiId !== undefined ? { upiId } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        ...(defaultCurrency ? { defaultCurrency } : {}),
        ...(country ? { country } : {}),
    });
    if (!updated) {
        return (0, response_js_1.sendError)(res, 'Failed to update user', 404, 'NOT_FOUND');
    }
    const { passwordHash: _, mPin: __, ...safeUser } = updated;
    return (0, response_js_1.sendSuccess)(res, safeUser, 'Profile updated successfully');
};
exports.updateMe = updateMe;
const uploadAvatar = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { base64, mimeType } = req.body;
    if (!base64) {
        return (0, response_js_1.sendError)(res, 'Base64 image data is required', 400, 'VALIDATION_ERROR');
    }
    const avatarUrl = await index_js_1.storageProvider.uploadBase64(base64, `avatar_${currentUserId}`, { mimeType });
    const updated = store_js_1.store.updateUser(currentUserId, { avatarUrl });
    return (0, response_js_1.sendSuccess)(res, { avatarUrl, user: updated }, 'Avatar uploaded successfully');
};
exports.uploadAvatar = uploadAvatar;
const syncContacts = async (req, res) => {
    const { contacts } = req.body;
    if (!Array.isArray(contacts)) {
        return (0, response_js_1.sendError)(res, 'Contacts array is required', 400, 'VALIDATION_ERROR');
    }
    const matches = store_js_1.store.matchContacts(contacts);
    const registeredCount = matches.filter(m => m.isRegistered).length;
    return (0, response_js_1.sendSuccess)(res, {
        contacts: matches,
        total: matches.length,
        registeredCount,
    }, `Synced ${matches.length} contacts (${registeredCount} registered on SplitMate)`);
};
exports.syncContacts = syncContacts;
const updateLocationCurrency = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const { countryCode } = req.body;
    if (!countryCode) {
        return (0, response_js_1.sendError)(res, 'Country code is required (e.g. IN, US, GB)', 400, 'VALIDATION_ERROR');
    }
    const currencyDetail = index_js_1.currencyService.getCurrencyForCountry(countryCode);
    const updated = store_js_1.store.updateUser(currentUserId, {
        country: countryCode.toUpperCase(),
        defaultCurrency: currencyDetail.code,
    });
    return (0, response_js_1.sendSuccess)(res, {
        country: countryCode.toUpperCase(),
        currency: currencyDetail,
        user: updated,
    }, `Default currency set to ${currencyDetail.code} (${currencyDetail.symbol}) based on location`);
};
exports.updateLocationCurrency = updateLocationCurrency;
const getUserById = async (req, res) => {
    const { id } = req.params;
    const user = store_js_1.store.findUserById(id);
    if (!user) {
        return (0, response_js_1.sendError)(res, 'User not found', 404, 'NOT_FOUND');
    }
    const { passwordHash: _, mPin: __, ...safeUser } = user;
    return (0, response_js_1.sendSuccess)(res, safeUser);
};
exports.getUserById = getUserById;
const deleteAccount = async (req, res) => {
    const currentUserId = req.user?.id;
    if (!currentUserId) {
        return (0, response_js_1.sendError)(res, 'Unauthorized', 401, 'UNAUTHORIZED');
    }
    const deleted = await store_js_1.store.deleteAccountAndAllData(currentUserId);
    if (!deleted) {
        return (0, response_js_1.sendError)(res, 'User account not found', 404, 'NOT_FOUND');
    }
    return (0, response_js_1.sendSuccess)(res, { deleted: true }, 'Account and all related data deleted permanently');
};
exports.deleteAccount = deleteAccount;
const getReferralInfo = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const rawUser = store_js_1.store.findUserById(currentUserId);
    if (!rawUser) {
        return (0, response_js_1.sendError)(res, 'User not found', 404, 'NOT_FOUND');
    }
    const user = (0, referral_service_js_1.ensureUserReferralCode)((0, referral_service_js_1.syncSubscriptionStatus)(rawUser));
    return (0, response_js_1.sendSuccess)(res, {
        referralCode: user.referralCode,
        referredBy: user.referredBy || null,
        referralCount: user.referralCount || 0,
        referralEarnings: user.referralEarnings || 0,
        rewardPerReferral: referral_service_js_1.REFERRAL_REWARD_RUPEES,
        subscriptionTier: user.subscriptionTier || 'free',
        subscriptionExpiresAt: user.subscriptionExpiresAt || null,
    });
};
exports.getReferralInfo = getReferralInfo;
const applyReferral = async (req, res) => {
    const currentUserId = req.user?.id || 'usr_me';
    const rawUser = store_js_1.store.findUserById(currentUserId);
    if (!rawUser) {
        return (0, response_js_1.sendError)(res, 'User not found', 404, 'NOT_FOUND');
    }
    const { referralCode } = req.body;
    if (!referralCode || typeof referralCode !== 'string') {
        return (0, response_js_1.sendError)(res, 'Referral code is required', 400, 'VALIDATION_ERROR');
    }
    const user = (0, referral_service_js_1.ensureUserReferralCode)(rawUser);
    const result = (0, referral_service_js_1.applyReferralCode)(user, referralCode);
    if (!result.success) {
        return (0, response_js_1.sendError)(res, result.message, 400, 'REFERRAL_ERROR');
    }
    const { passwordHash: _, mPin: __, ...safeUser } = result.updatedUser || user;
    return (0, response_js_1.sendSuccess)(res, {
        message: result.message,
        referrerName: result.referrerName,
        user: safeUser,
    }, result.message);
};
exports.applyReferral = applyReferral;
