package com.hisabnama.app;

import android.os.Bundle;
import android.util.Log;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "HisabnamaMainActivity";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        try {
            super.onCreate(savedInstanceState);
            if (this.bridge != null) {
                WebView webView = this.bridge.getWebView();
                if (webView != null) {
                    WebSettings settings = webView.getSettings();
                    if (settings != null) {
                        // Lock Android system font scaling to 100% for exact APK/AAB visual parity across all devices
                        settings.setTextZoom(100);
                    }
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Safe startup initialization error caught: " + e.getMessage(), e);
        }
    }
}
