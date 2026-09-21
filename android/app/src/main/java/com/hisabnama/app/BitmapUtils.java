package com.hisabnama.app;

import android.content.res.Resources;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Log;
import java.io.InputStream;

/**
 * High-performance Bitmap Downsampling Utility adhering strictly to
 * Google Play Console Memory & Performance recommendations.
 * Prevents OutOfMemory (OOM) exceptions and optimizes memory footprint
 * by computing power-of-two inSampleSize before decoding byte buffers into memory.
 */
public final class BitmapUtils {
    private static final String TAG = "BitmapUtils";

    private BitmapUtils() {
        // Utility class
    }

    /**
     * Calculate optimal inSampleSize based on requested target width and height.
     * Always returns a power-of-two value as recommended by Android documentation.
     */
    public static int calculateInSampleSize(BitmapFactory.Options options, int reqWidth, int reqHeight) {
        final int height = options.outHeight;
        final int width = options.outWidth;
        int inSampleSize = 1;

        if (height > reqHeight || width > reqWidth) {
            final int halfHeight = height / 2;
            final int halfWidth = width / 2;

            // Calculate the largest inSampleSize value that is a power of 2 and keeps both
            // height and width larger than or equal to the requested height and width.
            while ((halfHeight / inSampleSize) >= reqHeight && (halfWidth / inSampleSize) >= reqWidth) {
                inSampleSize *= 2;
            }
        }
        return Math.max(1, inSampleSize);
    }

    /**
     * Decodes and downsamples a bitmap from application resources safely.
     */
    public static Bitmap decodeSampledBitmapFromResource(Resources res, int resId, int reqWidth, int reqHeight) {
        try {
            // First decode with inJustDecodeBounds=true to check dimensions without allocating memory
            final BitmapFactory.Options options = new BitmapFactory.Options();
            options.inJustDecodeBounds = true;
            BitmapFactory.decodeResource(res, resId, options);

            // Calculate inSampleSize
            options.inSampleSize = calculateInSampleSize(options, reqWidth, reqHeight);

            // Decode bitmap with inSampleSize set
            options.inJustDecodeBounds = false;
            options.inPreferredConfig = Bitmap.Config.RGB_565; // Lower memory consumption when Alpha is not strictly required
            return BitmapFactory.decodeResource(res, resId, options);
        } catch (Throwable t) {
            Log.e(TAG, "Failed to downsample bitmap from resource: " + t.getMessage(), t);
            return null;
        }
    }

    /**
     * Decodes and downsamples a bitmap from a file path safely.
     */
    public static Bitmap decodeSampledBitmapFromFile(String filePath, int reqWidth, int reqHeight) {
        try {
            final BitmapFactory.Options options = new BitmapFactory.Options();
            options.inJustDecodeBounds = true;
            BitmapFactory.decodeFile(filePath, options);

            options.inSampleSize = calculateInSampleSize(options, reqWidth, reqHeight);
            options.inJustDecodeBounds = false;
            return BitmapFactory.decodeFile(filePath, options);
        } catch (Throwable t) {
            Log.e(TAG, "Failed to downsample bitmap from file: " + t.getMessage(), t);
            return null;
        }
    }

    /**
     * Decodes and downsamples a bitmap from a byte array safely.
     */
    public static Bitmap decodeSampledBitmapFromByteArray(byte[] data, int offset, int length, int reqWidth, int reqHeight) {
        try {
            final BitmapFactory.Options options = new BitmapFactory.Options();
            options.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(data, offset, length, options);

            options.inSampleSize = calculateInSampleSize(options, reqWidth, reqHeight);
            options.inJustDecodeBounds = false;
            return BitmapFactory.decodeByteArray(data, offset, length, options);
        } catch (Throwable t) {
            Log.e(TAG, "Failed to downsample bitmap from byte array: " + t.getMessage(), t);
            return null;
        }
    }
}
