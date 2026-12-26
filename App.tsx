import React, {useEffect, useState} from 'react';
import {Text, View} from 'react-native';
// "Eski" is how build 0.2.1 draws a slot, "yeni" is the fix.
const word = [...'KISIR'];
const font = {fontSize: 24, fontWeight: '800', lineHeight: 34, color: '#111'} as const;
const box = {flex: 1, maxWidth: 46, height: 54, borderRadius: 14, borderWidth: 2, borderColor: '#6A48F0', justifyContent: 'center', alignItems: 'center'} as const;
export default function App() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setN(v => Math.min(v + 1, word.length)), 700);
    return () => clearInterval(t);
  }, []);
  const slots = word.map((l, i) => (i < n ? l : ''));
  return (
    <View style={{flex: 1, backgroundColor: '#fff', paddingTop: 120, paddingHorizontal: 20, gap: 20}}>
      <Text style={{fontSize: 18}}>Eski</Text>
      <View style={{flexDirection: 'row', gap: 6}}>
        {slots.map((l, i) => <View key={i} style={box}><Text style={font}>{l}</Text></View>)}
      </View>
      <Text style={{fontSize: 18}}>Yeni</Text>
      <View style={{flexDirection: 'row', gap: 6}}>
        {slots.map((l, i) => <View key={i} style={box}>{!!l && <Text style={[font, {fontSize: 24.5, alignSelf: 'stretch', textAlign: 'center'}]}>{l}</Text>}</View>)}
      </View>
      <Text style={{fontSize: 18}}>Yeni, ayni stil</Text>
      <View style={{flexDirection: 'row', gap: 6}}>
        {slots.map((l, i) => <View key={i} style={box}>{!!l && <Text style={[font, {alignSelf: 'stretch', textAlign: 'center'}]}>{l}</Text>}</View>)}
      </View>
    </View>
  );
}
