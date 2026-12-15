
import React,{useState} from 'react';
import {Text,TextInput,TouchableOpacity} from 'react-native';
import {Screen,Card,H,P,Muted,Btn,Row,Badge} from '../components/ui';
import {FEATURES,APPS} from '../data/features'; import {useApp} from '../store/AppContext';
export function Index(){
 const {go}=useApp(); const [app,setApp]=useState('All'); const [q,setQ]=useState('');
 const list=FEATURES.filter(f=>(app==='All'||f.app===app)&&f.name.toLowerCase().includes(q.toLowerCase()));
 return <Screen title="Feature Index" sub={`${FEATURES.length} tracked features · INTERNAL QA ONLY — not shipped navigation`}>
  <TextInput value={q} onChangeText={setQ} placeholder="Search features…" style={{borderWidth:1,borderRadius:12,padding:12}}/>
  <Row>{['All',...APPS].map(a=><Btn key={a} ghost={app!==a} label={a} onPress={()=>setApp(a)}/>)}</Row>
  {list.map((f,i)=><TouchableOpacity key={i} onPress={()=>go('Feature',{name:f.name,app:f.app,status:f.status})}><Card><Row><Badge label={f.app}/><Text style={{marginLeft:8,fontWeight:'700'}}>{f.name}</Text></Row><Muted>Status: {f.status}</Muted></Card></TouchableOpacity>)}
 </Screen>;
}
const NOTES:Record<string,string>={
 'AI hifz mistake detection':'Spike-gated: accuracy across accents/riwayat + scholarly sign-off before build. Ephemeral audio, no training without consent, false-positive mercy.',
 'Imam Live scholar Q&A':'Governance-first: vetted scholars, moderated anonymous queue, no DM, safeguarding owner, reviewed archive. Severable.',
 'Dreams (gated)':'Etiquette-first sourced teaching only. Never fortune-telling, never generative-AI interpretation. Defer/exclude unless named reviewer owns corpus.',
 'Widgets & Live Activities':'Native shell (WidgetKit/ActivityKit) — UI preview here, native module in production build.',
 'Apple Watch':'watchOS companion — prayer, Qibla, tasbih complications. Native target required.',
 'QuranTV / Live':'Authorised streams only (Makkah/Madinah), licensing required.',
 'Halal food finder':'Claim levels Certified/Owner-declared/Community/Disputed, expiry downgrade, no pay-to-rank.',
};
export function Feature({params}:any){
 const name=params?.name||'Feature', app=params?.app||'ATHAR';
 return <Screen title={name} sub={`Source app: ${app} · status: ${params?.status||'ui'}`}>
  <Card><H>What it does</H><P>{NOTES[name]||'Specified in the consolidated documents with screen design, rules, states and acceptance tests. This React Native screen is the reachable home for the feature; licensed content / backend integrations are clearly labelled placeholders where required.'}</P></Card>
  <Card><H>Design</H><P>Golden main design tokens; re-skins with every selectable design pack. Arabic shaping and RTL are release blockers.</P></Card>
  <Card><H>Guardrails</H><P>Sincerity · Presence · Mercy. No ads, no tracking, no streak shame, no premium-locking sacred content.</P></Card>
 </Screen>;
}
