// Shared imperative audio playback on expo-audio (SDK 58).
// expo-av was removed from Expo Go in SDK 55; this replaces the old
// Audio.Sound.createAsync call sites with createAudioPlayer, keeping the
// same play / stop / unload / on-finish behaviour the screens rely on.
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

export type SoundHandle = {
  stop: () => Promise<void>;
  unload: () => Promise<void>;
};

let modeSet = false;

export async function playAudioUri(uri: string, onFinish?: () => void): Promise<SoundHandle> {
  if (!modeSet) {
    modeSet = true;
    // Recitation/athkar should be audible in silent mode and take audio focus.
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }
  const player = createAudioPlayer({ uri });
  let finished = false;
  const sub = player.addListener('playbackStatusUpdate', st => {
    if (st.didJustFinish && !finished) {
      finished = true;
      onFinish?.();
    }
  });
  player.play();
  return {
    stop: async () => {
      try { player.pause(); } catch { /* already stopped */ }
      try { await player.seekTo(0); } catch { /* not loaded */ }
    },
    unload: async () => {
      try { sub.remove(); } catch { /* already removed */ }
      try { player.pause(); } catch { /* already stopped */ }
      try { player.remove(); } catch { /* already released */ }
    },
  };
}
