// Athar iOS WidgetKit scaffold (original code, UNVERIFIED — needs dev build).
// Reads prayer/khatmah JSON from the shared App Group container written by
// the React Native app; falls back to a labelled placeholder.
import WidgetKit
import SwiftUI

struct AtharEntry: TimelineEntry {
    let date: Date
    let nextPrayer: String
    let khatmah: String
}

struct AtharProvider: TimelineProvider {
    func placeholder(in context: Context) -> AtharEntry {
        AtharEntry(date: Date(), nextPrayer: "ATHAR", khatmah: "Open the app")
    }
    func getSnapshot(in context: Context, completion: @escaping (AtharEntry) -> Void) {
        completion(load())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<AtharEntry>) -> Void) {
        let entry = load()
        completion(Timeline(entries: [entry], policy: .after(Date().addingTimeInterval(1800))))
    }
    private func load() -> AtharEntry {
        let defaults = UserDefaults(suiteName: "group.com.athar.golden")
        return AtharEntry(
            date: Date(),
            nextPrayer: defaults?.string(forKey: "nextPrayer") ?? "ATHAR Prayer",
            khatmah: defaults?.string(forKey: "khatmahProgress") ?? "Khatmah"
        )
    }
}

struct AtharWidgetView: View {
    var entry: AtharEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(entry.nextPrayer).font(.headline)
            Text(entry.khatmah).font(.caption)
        }
        .widgetURL(URL(string: "athar://prayer"))
    }
}

struct AtharWidgets: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "AtharPrayerWidget", provider: AtharProvider()) { entry in
            AtharWidgetView(entry: entry)
        }
        .configurationDisplayName("ATHAR Prayer")
        .description("Next prayer and khatmah progress")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}
