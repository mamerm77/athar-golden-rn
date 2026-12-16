import { Platform } from 'react-native';
import * as Font from 'expo-font';
import * as FileSystem from 'expo-file-system/legacy';
import { DK_OLD_MADINA_B64, DK_INDOPAK_B64 } from '../data/qul/dk-fonts-base64';

// DigitalKhatt Old Madina + IndoPak (SIL OFL 1.1, via QUL CDN), bundled
// offline as base64 (snapshot push is UTF-8 only) and decoded to cache.
let started = false;
export function loadDigitalKhattFonts() {
  if (started) return;
  started = true;
  (async () => {
    try {
      if (Platform.OS === 'web') {
        await Font.loadAsync({
          DigitalKhattOldMadina: `data:font/otf;base64,${DK_OLD_MADINA_B64}`,
          DigitalKhattIndoPak: `data:font/otf;base64,${DK_INDOPAK_B64}`,
        });
        return;
      }
      const dir = `${FileSystem.cacheDirectory}dk-fonts/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
      const files: Record<string, string> = {
        DigitalKhattOldMadina: DK_OLD_MADINA_B64,
        DigitalKhattIndoPak: DK_INDOPAK_B64,
      };
      const sources: Record<string, string> = {};
      for (const [family, b64] of Object.entries(files)) {
        const uri = `${dir}${family}.otf`;
        const info = await FileSystem.getInfoAsync(uri);
        if (!info.exists) {
          await FileSystem.writeAsStringAsync(uri, b64, { encoding: FileSystem.EncodingType.Base64 });
        }
        sources[family] = uri;
      }
      await Font.loadAsync(sources);
    } catch {
      // Layout readers fall back to Noto Naskh if font decode fails.
    }
  })();
}
