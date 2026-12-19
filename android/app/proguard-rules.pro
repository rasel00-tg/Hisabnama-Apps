# =============================================================================
# ProGuard & R8 Full Mode Optimization Rules for Hisabnama
# =============================================================================

# Optimization configuration for R8
-optimizations !code/simplification/arithmetic,!field/*,!class/merging/*
-optimizationpasses 5
-allowaccessmodification
-dontpreverify

# Preserve stack traces and essential metadata
-keepattributes SourceFile,LineNumberTable
-keepattributes *Annotation*
-keepattributes JavascriptInterface
-keepattributes InnerClasses,EnclosingMethod,Signature

# Capacitor Framework & Core Engine
-keep public class com.getcapacitor.** { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep public class * extends com.getcapacitor.BridgeActivity { *; }
-keep class com.getcapacitor.annotation.CapacitorPlugin { *; }
-keep class com.getcapacitor.annotation.ActivityCallback { *; }
-keep class com.getcapacitor.annotation.Permission { *; }
-keep class com.getcapacitor.annotation.PermissionCallback { *; }

# WebView JavaScript Interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Android Native Utilities (Bitmap downsampling & native helpers)
-keep class com.hisabnama.app.** { *; }
-keepclassmembers class com.hisabnama.app.BitmapUtils {
    public static *;
}

# Capacitor Official & Community Plugins
-keep class com.capacitorjs.plugins.app.** { *; }
-keep class com.capacitorjs.plugins.browser.** { *; }
-keep class com.capacitorjs.plugins.filesystem.** { *; }
-keep class com.capacitorjs.plugins.geolocation.** { *; }
-keep class com.capacitorjs.plugins.haptics.** { *; }
-keep class com.capacitorjs.plugins.localnotifications.** { *; }
-keep class com.capacitorjs.plugins.share.** { *; }
-keep class com.capacitorcommunity.keepawake.** { *; }
-keep class io.capawesome.capacitorjs.plugins.appupdate.** { *; }

# Google Play Core In-App Updates (Release AAB/APK safety)
-keep class com.google.android.play.core.** { *; }
-dontwarn com.google.android.play.core.**

# Cordova Plugin Bridge Compatibility
-keep class org.apache.cordova.** { *; }
-keep class * extends org.apache.cordova.CordovaPlugin { *; }

# AndroidX Core & UI
-keep class androidx.core.splashscreen.** { *; }
-keep class androidx.coordinatorlayout.** { *; }
-keep class androidx.appcompat.** { *; }

# Suppress harmless build warnings from third-party libraries
-dontwarn org.apache.cordova.**
-dontwarn com.google.android.gms.**
-dontwarn androidx.**
