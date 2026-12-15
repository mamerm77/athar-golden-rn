
import React from 'react';
import {View,Text,TouchableOpacity} from 'react-native';
import {Screen,Card,H,P,Muted,Badge,Btn,Row} from '../components/ui';
import {THEMES} from '../theme/themes'; import {useApp} from '../store/AppContext';
export default function Designs(){
 const {s,update}=useApp();
 const {go}=useApp();
 return <Screen title="Look & Feel" sub={`${THEMES.length} design packs · Golden is the main design · original colour interpretations`}>
  <Card><H>Counter styles</H><P>Tasbih counter appearance: {s.counterStyle}</P>
   <Row>{['medallion','minimal','large'].map(c=><Btn key={c} ghost={s.counterStyle!==c} label={c} onPress={()=>update({counterStyle:c})}/>)}</Row>
   <Btn ghost label="Open tasbih" onPress={()=>go('Tasbih')}/></Card>
  {THEMES.map(t=><TouchableOpacity key={t.id} accessibilityRole="button" accessibilityLabel={`${t.name} design${s.themeId===t.id?', active':''}`} onPress={()=>update({themeId:t.id})}>
   <Card style={{backgroundColor:t.surface,borderColor:s.themeId===t.id?t.accent:t.border,borderWidth:s.themeId===t.id?3:1}}>
    <View style={{flexDirection:'row'}}><View style={{width:44,height:44,borderRadius:12,backgroundColor:t.deep,borderWidth:2,borderColor:t.gold}}/>
    <View style={{marginLeft:12,flex:1}}><Text style={{fontWeight:'800',color:t.text,fontSize:17}}>{t.name}</Text><Text style={{color:t.muted}}>{t.source}</Text></View>
    {t.main&&<Badge label="MAIN DESIGN"/>}{s.themeId===t.id&&<Badge label="ACTIVE"/>}</View>
    <View style={{flexDirection:'row',marginTop:10}}>{[t.primary,t.deep,t.accent,t.bg,t.mushafBg].map((c,i)=><View key={i} style={{width:28,height:28,borderRadius:8,backgroundColor:c,borderWidth:1,borderColor:t.border,marginRight:6}}/>)}</View>
   </Card></TouchableOpacity>)}
 </Screen>;
}
