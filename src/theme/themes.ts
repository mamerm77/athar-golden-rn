export type ThemePack = {
  id: string; name: string; source: string; main?: boolean;
  bg: string; surface: string; card: string; primary: string; deep: string;
  accent: string; gold: string; text: string; muted: string; border: string;
  mushafBg: string; onPrimary: string; dark?: boolean;
};
// Main design = Golden (Golden Quran benchmark). Others selectable design packs,
// original colour interpretations — no copied assets/branding.
export const THEMES: ThemePack[] = [
  { id:'golden', name:'Golden Mushaf', source:'Golden Quran — MAIN DESIGN', main:true, bg:'#F3EAD3', surface:'#FBF6E9', card:'#FBF6E9', primary:'#0E7A4A', deep:'#064E3B', accent:'#C9A227', gold:'#C9A227', text:'#1E2A24', muted:'#6B7A70', border:'#E7D9AE', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'athar', name:'ATHAR Emerald', source:'ATHAR', bg:'#E6F4EA', surface:'#F4FBF6', card:'#FFFFFF', primary:'#0E7A4A', deep:'#064E3B', accent:'#C9A227', gold:'#C9A227', text:'#14231B', muted:'#5F7267', border:'#CBE6D4', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'majeed', name:'Majeed Emerald', source:'Quran Majeed', bg:'#E8F6EE', surface:'#FFFFFF', card:'#FFFFFF', primary:'#009688', deep:'#00695C', accent:'#FFC107', gold:'#C9A227', text:'#12312B', muted:'#5E7A72', border:'#C8E6C9', mushafBg:'#FFFDE7', onPrimary:'#FFFFFF' },
  { id:'huzur', name:'Huzur Calm', source:'Huzur', bg:'#F2F5F0', surface:'#FFFFFF', card:'#FFFFFF', primary:'#4A7C59', deep:'#2E4A38', accent:'#A8C3A0', gold:'#B9975B', text:'#22301F', muted:'#71806E', border:'#DCE6DA', mushafBg:'#FAF7EE', onPrimary:'#FFFFFF' },
  { id:'khatmah', name:'Khatmah Noir', source:'Khatmah', bg:'#111111', surface:'#1B1B1B', card:'#222222', primary:'#39FF14', deep:'#000000', accent:'#39FF14', gold:'#C9A227', text:'#F5F5F5', muted:'#AAAAAA', border:'#333333', mushafBg:'#1E1B14', onPrimary:'#000000', dark:true },
  { id:'imuslim', name:'iMuslim Teal', source:'iMuslim360', bg:'#E0F2F1', surface:'#FFFFFF', card:'#FFFFFF', primary:'#00838F', deep:'#004D5A', accent:'#26A69A', gold:'#C9A227', text:'#0F2E33', muted:'#5B7A80', border:'#B2DFDB', mushafBg:'#FFF8E1', onPrimary:'#FFFFFF' },
  { id:'ayahdeck', name:'AyahDeck Royal', source:'AyahDeck', bg:'#0B3D2E', surface:'#114734', card:'#155C43', primary:'#C9A227', deep:'#07281E', accent:'#E8C766', gold:'#E8C766', text:'#FFF8E1', muted:'#C8D8CC', border:'#1E6B4F', mushafBg:'#FBF3DC', onPrimary:'#1E2A24', dark:true },
  { id:'nihayet', name:'NihAyet Dawn', source:'NihAyet', bg:'#0E2A23', surface:'#14362C', card:'#1A4436', primary:'#C9A227', deep:'#081B15', accent:'#E8C766', gold:'#E8C766', text:'#F7F3E3', muted:'#B9C9BE', border:'#245544', mushafBg:'#FBF3DC', onPrimary:'#1E2A24', dark:true },
  { id:'ihsan', name:'Ihsan Navy', source:'Ihsan Flow', bg:'#E8EEF7', surface:'#FFFFFF', card:'#FFFFFF', primary:'#1B3A6B', deep:'#0E2142', accent:'#4A7FC2', gold:'#C9A227', text:'#12233F', muted:'#5E718C', border:'#C5D3E8', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'tarteel', name:'Tarteel Fresh', source:'Tarteel', bg:'#E6FBF2', surface:'#FFFFFF', card:'#FFFFFF', primary:'#00BFA6', deep:'#00796B', accent:'#29B6F6', gold:'#C9A227', text:'#0C2E2A', muted:'#5E7F7A', border:'#B2EBE0', mushafBg:'#FFFDE7', onPrimary:'#FFFFFF' },
  { id:'islambook', name:'Islambook Bright', source:'Islambook', bg:'#FFF4EC', surface:'#FFFFFF', card:'#FFFFFF', primary:'#E91E63', deep:'#880E4F', accent:'#00ACC1', gold:'#C9A227', text:'#33131F', muted:'#7A5E6A', border:'#F8BBD0', mushafBg:'#FFF8E1', onPrimary:'#FFFFFF' },
  { id:'muslimapp', name:'Muslim App Green', source:'Muslim App', bg:'#E8F5E9', surface:'#FFFFFF', card:'#FFFFFF', primary:'#2E9E5B', deep:'#14532D', accent:'#E53935', gold:'#C9A227', text:'#14301E', muted:'#5F7A68', border:'#C8E6C9', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'athkar', name:'Athkar Sky', source:'Athkar', bg:'#E1F5FE', surface:'#FFFFFF', card:'#FFFFFF', primary:'#039BE5', deep:'#01579B', accent:'#4FC3F7', gold:'#C9A227', text:'#0C2B3E', muted:'#5E7A8C', border:'#B3E5FC', mushafBg:'#FFFDE7', onPrimary:'#FFFFFF' },
  { id:'deen', name:'Deen Noir', source:'Deen', bg:'#000000', surface:'#111111', card:'#1A1A1A', primary:'#FFFFFF', deep:'#000000', accent:'#C9A227', gold:'#C9A227', text:'#FFFFFF', muted:'#BBBBBB', border:'#2A2A2A', mushafBg:'#1E1B14', onPrimary:'#000000', dark:true },
  { id:'duaazkar', name:'Dua & Azkar Sand', source:'Dua & Azkar', bg:'#F5EEDD', surface:'#FFFDF5', card:'#FFFFFF', primary:'#8D6E63', deep:'#3E2723', accent:'#C9A227', gold:'#C9A227', text:'#2E211C', muted:'#7A6A62', border:'#E0D2B8', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'muna', name:'Muslim Muna Green', source:'Muslim Muna', bg:'#E6F7EE', surface:'#FFFFFF', card:'#FFFFFF', primary:'#00A86B', deep:'#005C3A', accent:'#FFD54F', gold:'#C9A227', text:'#0E2E1F', muted:'#5E7F6E', border:'#B9E8CF', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'tayiba', name:'Tayiba Sand & Gold', source:'Quran Tayiba original', bg:'#F6EFE0', surface:'#FFFDF6', card:'#FFFFFF', primary:'#0E7A4A', deep:'#064E3B', accent:'#C9A227', gold:'#C9A227', text:'#1E2A24', muted:'#6B7A70', border:'#E7D9AE', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
  { id:'madinah', name:'Madinah Night', source:'Quran Tayiba original', bg:'#0C1F1A', surface:'#122B24', card:'#17362D', primary:'#C9A227', deep:'#071612', accent:'#E8C766', gold:'#E8C766', text:'#F7F3E3', muted:'#B9C9BE', border:'#245544', mushafBg:'#FBF3DC', onPrimary:'#1E2A24', dark:true },
  { id:'rose', name:'Rose Garden', source:'Quran Tayiba original', bg:'#FBF0F2', surface:'#FFFFFF', card:'#FFFFFF', primary:'#9D2C4A', deep:'#5C1A2E', accent:'#C9A227', gold:'#C9A227', text:'#33131F', muted:'#7A5E6A', border:'#F0CBD5', mushafBg:'#FFF8E1', onPrimary:'#FFFFFF' },
  { id:'ocean', name:'Ocean Depth', source:'Quran Tayiba original', bg:'#E6F2F7', surface:'#FFFFFF', card:'#FFFFFF', primary:'#0B5E7A', deep:'#06394B', accent:'#C9A227', gold:'#C9A227', text:'#0C2B3E', muted:'#5E7A8C', border:'#BFDCE8', mushafBg:'#FBF3DC', onPrimary:'#FFFFFF' },
];
export const themeById = (id: string) => THEMES.find(t => t.id === id) ?? THEMES[0];
