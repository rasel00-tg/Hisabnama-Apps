import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export const CURRENT_APP_VERSION = '2.7.5';
export const APP_PACKAGE_ID = 'com.hisabnama.app';

/**
 * Compare two semver-like version strings.
 * Returns true if currentVersion is strictly less than minSupportedVersion.
 */
export function isVersionLower(currentVersion, minSupportedVersion) {
  if (!minSupportedVersion || !currentVersion) return false;

  const parse = (v) =>
    v
      .toString()
      .trim()
      .replace(/[^0-9.]/g, '')
      .split('.')
      .map((num) => parseInt(num, 10) || 0);

  const current = parse(currentVersion);
  const min = parse(minSupportedVersion);
  const maxLen = Math.max(current.length, min.length);

  for (let i = 0; i < maxLen; i++) {
    const c = current[i] || 0;
    const m = min[i] || 0;
    if (c < m) return true;
    if (c > m) return false;
  }

  return false;
}

/**
 * Opens Google Play Store page directly via market:// protocol,
 * falling back to web URL.
 */
export async function openPlayStore(appId = APP_PACKAGE_ID) {
  const marketUrl = `market://details?id=${appId}`;
  const webPlayStoreUrl = `https://play.google.com/store/apps/details?id=${appId}`;

  try {
    if (Capacitor.isNativePlatform()) {
      try {
        await Browser.open({ url: marketUrl });
        return;
      } catch (nativeErr) {
        console.warn('Market intent failed, trying web URL:', nativeErr);
      }
      await Browser.open({ url: webPlayStoreUrl });
    } else {
      window.open(webPlayStoreUrl, '_blank', 'noopener,noreferrer');
    }
  } catch (err) {
    console.error('Error opening Play Store:', err);
    window.location.href = webPlayStoreUrl;
  }
}

/**
 * Lightweight remote version checker with Firestore REST fallback / config endpoint.
 * Requires 0 heavy external storage plugins, ensuring maximum speed & zero APK bloat.
 */
export async function fetchRemoteMinVersion(projectId = 'amar-hisab') {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    // 1. Check lightweight Firestore REST API for app_config/version or system_config/force_update
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/app_config/version`;
    const response = await fetch(firestoreUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const minVersion =
        data.fields?.min_supported_version?.stringValue ||
        data.fields?.min_version?.stringValue ||
        data.fields?.version?.stringValue;

      const isForceUpdate =
        data.fields?.force_update?.booleanValue !== undefined
          ? data.fields?.force_update?.booleanValue
          : true;

      if (minVersion) {
        return {
          minSupportedVersion: minVersion,
          forceUpdate: isForceUpdate,
          updateUrl: data.fields?.update_url?.stringValue || null,
        };
      }
    }
  } catch (err) {
    // Network or offline: graceful fallback without blocking normal offline usage
    console.warn('Remote version check skipped / offline:', err?.message || err);
  } finally {
    clearTimeout(timeoutId);
  }

  return null;
}
