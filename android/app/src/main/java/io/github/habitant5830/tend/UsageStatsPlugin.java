package io.github.habitant5830.tend;

import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Process;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;

@CapacitorPlugin(name = "UsageStats")
public class UsageStatsPlugin extends Plugin {
    @PluginMethod
    public void checkPermission(PluginCall call) {
        AppOpsManager appOps =
                (AppOpsManager) getContext().getSystemService(Context.APP_OPS_SERVICE);

        int mode =
                appOps.checkOpNoThrow(
                        AppOpsManager.OPSTR_GET_USAGE_STATS,
                        Process.myUid(),
                        getContext().getPackageName());

        JSObject result = new JSObject();
        result.put("granted", mode == AppOpsManager.MODE_ALLOWED);

        call.resolve(result);
    }

    @PluginMethod
    public void openUsageSettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        getContext().startActivity(intent);

        call.resolve();
    }

    @PluginMethod
    public void checkInstalledApps(PluginCall call) {
        JSArray packageNames = call.getArray("packageNames");

        if (packageNames == null) {
            call.reject("Package names are required.");
            return;
        }

        PackageManager packageManager = getContext().getPackageManager();
        JSObject installedApps = new JSObject();

        try {
            for (int i = 0; i < packageNames.length(); i++) {
                String packageName = packageNames.getString(i);

                try {
                    packageManager.getPackageInfo(packageName, 0);
                    installedApps.put(packageName, true);
                } catch (PackageManager.NameNotFoundException error) {
                    installedApps.put(packageName, false);
                }
            }
        } catch (JSONException error) {
            call.reject("Could not read package names.", error);
            return;
        }

        JSObject result = new JSObject();
        result.put("installedApps", installedApps);

        call.resolve(result);
    }

    @PluginMethod
    public void getAppUsage(PluginCall call) {
        String packageName = call.getString("packageName");
        Long startTime = call.getLong("startTime");
        Long endTime = call.getLong("endTime");

        if (packageName == null || startTime == null || endTime == null) {
            call.reject("Package name, start time and end time are required.");
            return;
        }

        UsageStatsManager manager =
                (UsageStatsManager) getContext().getSystemService(Context.USAGE_STATS_SERVICE);

        long dayStart = getStartOfDay(startTime);
        long nextDayStart = getStartOfNextDay(startTime);

        List<UsageStats> stats =
                manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, dayStart, nextDayStart);

        long totalUsage = 0;

        for (UsageStats usage : stats) {
            if (packageName.equals(usage.getPackageName())) {
                totalUsage += usage.getTotalTimeInForeground();
            }
        }

        JSObject result = new JSObject();
        result.put("packageName", packageName);
        result.put("totalTimeInForeground", totalUsage);

        call.resolve(result);
    }

    private long getStartOfDay(long timestamp) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(timestamp);

        calendar.set(Calendar.HOUR_OF_DAY, 0);
        calendar.set(Calendar.MINUTE, 0);
        calendar.set(Calendar.SECOND, 0);
        calendar.set(Calendar.MILLISECOND, 0);

        return calendar.getTimeInMillis();
    }

    private long getStartOfNextDay(long timestamp) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(getStartOfDay(timestamp));

        calendar.add(Calendar.DAY_OF_MONTH, 1);

        return calendar.getTimeInMillis();
    }

    @PluginMethod
    public void getWeeklyUsage(PluginCall call) {
        String packageName = call.getString("packageName");

        if (packageName == null) {
            call.reject("Package name is required.");
            return;
        }

        UsageStatsManager manager =
                (UsageStatsManager) getContext().getSystemService(Context.USAGE_STATS_SERVICE);

        Calendar calendar = Calendar.getInstance();
        calendar.set(Calendar.HOUR_OF_DAY, 0);
        calendar.set(Calendar.MINUTE, 0);
        calendar.set(Calendar.SECOND, 0);
        calendar.set(Calendar.MILLISECOND, 0);

        JSArray weeklyUsage = new JSArray();

        SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd", Locale.US);

        int daysSinceSunday = calendar.get(Calendar.DAY_OF_WEEK) - 1;

        calendar.add(Calendar.DAY_OF_MONTH, -daysSinceSunday);

        for (int i = 0; i < 7; i++) {
            long dayStart = calendar.getTimeInMillis();

            calendar.add(Calendar.DAY_OF_MONTH, 1);

            long dayEnd = calendar.getTimeInMillis();

            List<UsageStats> stats =
                    manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, dayStart, dayEnd);

            long totalUsage = 0;

            if (stats != null) {
                for (UsageStats usage : stats) {
                    if (packageName.equals(usage.getPackageName())) {
                        totalUsage += usage.getTotalTimeInForeground();
                    }
                }
            }

            JSObject dayResult = new JSObject();
            dayResult.put("date", dateFormat.format(new Date(dayStart)));
            dayResult.put("totalTimeInForeground", totalUsage);

            weeklyUsage.put(dayResult);
        }
        JSObject result = new JSObject();
        result.put("packageName", packageName);
        result.put("days", weeklyUsage);

        call.resolve(result);
    }
}
