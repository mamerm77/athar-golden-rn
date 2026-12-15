# Native targets — Phase 4 scaffolding (UNVERIFIED)

Original Athar scaffolding for Golden-parity widgets/Watch. These targets
**cannot run in Expo Go** and have not been compiled here (no Xcode/Android
SDK/Apple or Google developer account in this environment).

To activate:
1. `npx eas build --profile development --platform ios` (and android) with
   Amer's Apple Developer / Google Play accounts.
2. iOS: add a Widget Extension target in the generated project, drop in
   `ios/AtharWidgets.swift`, enable App Group `group.com.athar.golden`
   (already set by `plugins/withAtharWidgets.js`), and write prayer/khatmah
   JSON to the shared container from the app.
3. Android: copy `android/AtharPrayerWidgetProvider.kt` + the widget info XML
   into the generated project (manifest receiver already added by the plugin).
4. Watch: create a watchOS companion target showing next prayer + Qibla
   bearing from the same shared data; see `watch/README.md`.
5. Verify on real hardware before claiming parity (PARITY.md keeps this row
   partial until then).
