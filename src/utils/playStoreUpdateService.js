import { Capacitor } from '@capacitor/core';
import {
    AppUpdate,
    AppUpdateAvailability,
    AppUpdateResultCode,
} from '@capawesome/capacitor-app-update';
import { openPlayStore } from './versionService';

/**
 * Returns true strictly on Native Android (never runs on web / localhost preview).
 */
export function isNativeAndroid() {
    try {
        return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
    } catch (_) {
        return false;
    }
}

/**
 * Checks Google Play Store directly via Play Core In-App Updates API (zero Firebase).
 * If an update is available, immediately launches Google Play's native IMMEDIATE update flow.
 * If the user cancels/backs out or immediate UI cannot open, returns { status: 'blocked' }
 * so the app displays an un-dismissible Force Update blocker modal.
 * Safely catches offline or sideloaded/debug APK errors without crashing.
 */
export async function checkAndPerformPlayStoreForceUpdate() {
    if (!isNativeAndroid()) {
        return { status: 'none', updateInfo: null };
    }

    try {
        const info = await AppUpdate.getAppUpdateInfo();
        const availability = info?.updateAvailability;

        const isUpdatePending =
            availability === AppUpdateAvailability.UPDATE_AVAILABLE ||
            availability === AppUpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;

        if (!isUpdatePending) {
            return { status: 'none', updateInfo: info };
        }

        if (info.immediateUpdateAllowed) {
            try {
                const result = await AppUpdate.performImmediateUpdate();
                if (result && result.code === AppUpdateResultCode.OK) {
                    return { status: 'updated', updateInfo: info };
                }
                // User pressed Back / Cancel or flow returned non-OK -> lock app behind blocker
                return { status: 'blocked', updateInfo: info };
            } catch (immediateErr) {
                console.warn('Immediate update cancelled or failed, locking UI:', immediateErr?.message || immediateErr);
                return { status: 'blocked', updateInfo: info };
            }
        }

        // Update is available on Play Store even if immediateUpdateAllowed is false -> lock app
        return { status: 'blocked', updateInfo: info };
    } catch (err) {
        // Offline or sideloaded test APK (not installed from Play Store): fail gracefully, never crash
        console.warn('Play Store update check skipped (offline or non-Play install):', err?.message || err);
        return { status: 'none', updateInfo: null };
    }
}

/**
 * Triggered when the user taps "এখনই আপডেট করুন" on the un-dismissible Force Update Blocker Modal.
 * Retries native Immediate Update first; if unavailable or cancelled, opens Play Store directly.
 */
export async function triggerPlayStoreManualUpdate() {
    if (!isNativeAndroid()) {
        await openPlayStore();
        return { updated: false };
    }

    try {
        const info = await AppUpdate.getAppUpdateInfo();
        const availability = info?.updateAvailability;
        const isUpdatePending =
            availability === AppUpdateAvailability.UPDATE_AVAILABLE ||
            availability === AppUpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;

        if (isUpdatePending && info.immediateUpdateAllowed) {
            const result = await AppUpdate.performImmediateUpdate();
            if (result && result.code === AppUpdateResultCode.OK) {
                return { updated: true };
            }
        }
    } catch (err) {
        console.warn('Manual immediate update retry failed, opening Play Store:', err?.message || err);
    }

    try {
        await AppUpdate.openAppStore();
    } catch (storeErr) {
        console.warn('AppUpdate.openAppStore failed, falling back to browser/market:', storeErr?.message || storeErr);
        await openPlayStore();
    }

    return { updated: false };
}
