# Verse-to-video MP4 export — dev-build scaffold (UNVERIFIED)

Expo Go cannot load a native video encoder, and ffmpeg-kit was retired in
2025 (binaries removed). The in-app Phase 5 Verse video screen therefore
exports the animated card image and the recitation MP3 separately, honestly
labelled. A single MP4 needs a development build:

- iOS: AVAssetWriter (AVFoundation) — append captured card frames
  (react-native-view-shot) at 30fps, mux the recitation MP3 as AAC.
- Android: MediaCodec + MediaMuxer — same frame sequence + audio track.
- Or a maintained FFmpeg native module in a dev build (licence/size review;
  LGPL/GPL obligations per build), or a backend render service (cost,
  privacy, and reciter-audio export rights to clear first).

Status: scaffold/plan only. No native code here is compiled or verified.
Requires EAS dev build + Apple/Google accounts + hardware test, like
native-widgets/. Reciter-audio export rights must be cleared before any
store release of MP4 sharing.
