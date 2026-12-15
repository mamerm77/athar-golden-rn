// Expo config plugin — Phase 4 groundwork for iOS WidgetKit + Android
// app-widget targets (prayer times + khatmah progress).
// HONEST LIMIT: widgets/Watch cannot run in Expo Go. This plugin only wires
// entitlements/manifest entries for an EAS development build; the native
// target code lives in native-widgets/ and must be added to the generated
// iOS/Android projects and verified on hardware with Amer's Apple/Google
// developer accounts. Nothing here is claimed working until then.
const { withEntitlementsPlist, withAndroidManifest } = require('@expo/config-plugins');

function withAtharWidgets(config) {
  config = withEntitlementsPlist(config, (c) => {
    c.modResults['com.apple.security.application-groups'] = ['group.com.athar.golden'];
    return c;
  });
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application[0];
    app.receiver = app.receiver || [];
    if (!app.receiver.some((r) => r.$['android:name'] === '.AtharPrayerWidgetProvider')) {
      app.receiver.push({
        $: { 'android:name': '.AtharPrayerWidgetProvider', 'android:exported': 'true', 'android:label': 'ATHAR Prayer' },
        'intent-filter': [{ action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }] }],
        'meta-data': [{ $: { 'android:name': 'android.appwidget.provider', 'android:resource': '@xml/athar_prayer_widget_info' } }],
      });
    }
    return c;
  });
  return config;
}
module.exports = withAtharWidgets;
