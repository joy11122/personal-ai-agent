package com.joyhalder.personalaiagent;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.speech.RecognizerIntent;
import android.content.ActivityNotFoundException;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import java.util.ArrayList;
import android.net.Uri;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.regex.Pattern;

@CapacitorPlugin(
    name = "DeviceActions",
    permissions = {
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class DeviceActionsPlugin extends Plugin {
    private static final Pattern PHONE = Pattern.compile("^\\\\+?[0-9 ()-]{5,20}$");
    private static final Pattern PACKAGE = Pattern.compile("^[a-zA-Z][a-zA-Z0-9_]*(\\\\.[a-zA-Z][a-zA-Z0-9_]*)+$");

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33) {
            JSObject result = new JSObject(); result.put("granted", true); call.resolve(result); return;
        }
        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject result = new JSObject(); result.put("granted", true); call.resolve(result); return;
        }
        requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
    }

    @PermissionCallback
    private void notificationPermissionCallback(PluginCall call) {
        JSObject result = new JSObject();
        result.put("granted", getPermissionState("notifications") == PermissionState.GRANTED);
        call.resolve(result);
    }

    @PluginMethod
    public void recognizeSpeech(PluginCall call) {
        String language = call.getString("language", "bn-BD");
        if (!"bn-BD".equals(language) && !"en-US".equals(language)) {
            call.reject("Unsupported voice language."); return;
        }
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "bn-BD".equals(language) ? "এখন বলুন" : "Speak now");
        try {
            startActivityForResult(call, intent, "speechRecognitionResult");
        } catch (ActivityNotFoundException error) {
            call.reject("No speech recognition service is installed on this device.", error);
        }
    }

    @ActivityCallback
    private void speechRecognitionResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != android.app.Activity.RESULT_OK || result.getData() == null) {
            call.reject("Voice input was cancelled or no speech was recognized."); return;
        }
        ArrayList<String> matches = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (matches == null || matches.isEmpty() || matches.get(0).trim().isEmpty()) {
            call.reject("No speech was recognized."); return;
        }
        JSObject response = new JSObject();
        response.put("transcript", matches.get(0).trim());
        call.resolve(response);
    }

    @PluginMethod
    public void scheduleAlarm(PluginCall call) {
        String title = call.getString("title");
        String body = call.getString("body");
        Long alarmAt = call.getLong("at");
        long at = alarmAt == null ? 0L : alarmAt;
        if (title == null || title.trim().isEmpty() || title.length() > 100 ||
            body == null || body.length() > 300 || at <= System.currentTimeMillis()) {
            call.reject("Provide a title, a short message and a future time."); return;
        }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            call.reject("Notification permission is required."); return;
        }
        int id = (int) (System.currentTimeMillis() & 0x7fffffff);
        Intent intent = new Intent(getContext(), AlarmReceiver.class);
        intent.putExtra("title", title.trim()); intent.putExtra("body", body.trim());
        PendingIntent pending = PendingIntent.getBroadcast(getContext(), id, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager manager = (AlarmManager) getContext().getSystemService(android.content.Context.ALARM_SERVICE);
        if (manager == null) { call.reject("Alarm service is unavailable."); return; }
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending);
        JSObject result = new JSObject(); result.put("scheduled", true); result.put("id", id); call.resolve(result);
    }

    @PluginMethod
    public void openSmsComposer(PluginCall call) {
        String phone = call.getString("phone");
        String body = call.getString("body", "");
        if (phone == null || !PHONE.matcher(phone).matches() || body.length() > 1000) {
            call.reject("Enter a valid phone number and a message under 1000 characters."); return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.encode(phone)));
            intent.putExtra("sms_body", body);
            getActivity().startActivity(Intent.createChooser(intent, "Choose messaging app"));
            JSObject result = new JSObject(); result.put("opened", true); call.resolve(result);
        } catch (Exception error) { call.reject("No messaging app is available.", error); }
    }

    @PluginMethod
    public void launchApp(PluginCall call) {
        String packageName = call.getString("packageName");
        if (packageName == null || !PACKAGE.matcher(packageName).matches()) {
            call.reject("Enter a valid Android package name."); return;
        }
        try {
            Intent intent = getContext().getPackageManager().getLaunchIntentForPackage(packageName);
            if (intent == null) { call.reject("That app is not installed or cannot be opened."); return; }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(intent);
            JSObject result = new JSObject(); result.put("opened", true); call.resolve(result);
        } catch (Exception error) { call.reject("Unable to open that app.", error); }
    }
}
