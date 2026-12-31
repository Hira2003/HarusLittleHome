import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';
import { catalogue, coins, type Item, type ItemId, type Save } from './game';
import { levels } from './levels';
import { Button, center, CircleButton, colors, furniture, Icon, icons, Mark, Money, row, shadow, T, Tap, topicArt } from './ui';

// Draw from the back wall to the front of the rug. Each anchor is the
// center of an object's bottom edge, expressed as a fraction of the room.
const spots: [ItemId, number, number, number][] = [
  ['clock', .073, .32, .146],
  ['fridge', .11, .615, .315],
  ['shelf', .338, .590, .244],
  ['bed', .815, .657, .354],
  ['plant', .886, .782, .217],
  ['chair', .15, .782, .302],
  ['basket', .307, .907, .175],
  ['teddy', .122, .896, .177],
  ['table', .69, .903, .267],
];
const pct = (n: number): `${number}%` => `${100 * n}%`;

function Shadow({ width = '78%', feet = false }: { width?: `${number}%`; feet?: boolean }) {
  return <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center',
    bottom: feet ? '-2%' : '1%', width, height: feet ? '6%' : '13%' }}>
    <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none">
      <Ellipse cx={50} cy={10} rx={50} ry={10} fill="#693852" opacity={0.17}/>
    </Svg>
  </View>;
}

function RoomArt({ save, onItem, greeting }: {
  save: Save; onItem: (item: Item) => void; greeting: string;
}) {
  const [line, setLine] = useState(greeting);
  const [quote, setQuote] = useState(0);
  const bob = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const quotes = ['Hi! I’m Haru.', 'Can you find the kitten?', 'A quiz before tea?', 'I love this little rug!', 'Purple is my favorite!'];

  useEffect(() => {
    if (!save.motion) return;
    const fade = (toValue: number) => Animated.timing(bob, {
      toValue, duration: 1450, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
    });
    const loop = Animated.loop(Animated.sequence([fade(1), fade(0)]));
    loop.start();
    return () => { loop.stop(); bob.setValue(0); };
  }, [save.motion, bob]);

  useEffect(() => {
    if (line === '') return;
    const timer = setTimeout(() => setLine(''), 4700);
    return () => clearTimeout(timer);
  }, [line]);

  function hello() {
    setLine(quotes[quote]);
    setQuote((quote + 1) % quotes.length);
    if (!save.motion) return;
    hop.stopAnimation();
    hop.setValue(0);
    Animated.sequence([
      Animated.timing(hop, { toValue: -18, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start();
  }
  const filled = save.owned.length > save.hidden.length;
  const base = filled ? .79 : .80;
  const size = filled ? .215 : .233;
  const left = .50;
  return <View style={StyleSheet.absoluteFill}>
    <Image resizeMode="stretch" source={require('../assets/room.jpg')} style={s.background} fadeDuration={0}/>
    <Tap onPress={() => setLine('Shhh… she’s dreaming!')} label="Pet the sleeping kitten"
      style={{ position: 'absolute', top: '36%', left: '49%', width: '16%', height: '8%' }}>
      <View />
    </Tap>
    {spots.map(([id, x, y, w]) => {
      if (!save.owned.includes(id) || save.hidden.includes(id)) return null;
      const item = catalogue.find(i => i.id === id)!;
      return <Tap key={id} label={'Manage ' + item.name} onPress={() => onItem(item)} style={{
        position: 'absolute', left: pct(x - w / 2), bottom: pct(1 - y), width: pct(w), aspectRatio: 1,
      }}>
        {id !== 'clock' && <Shadow width={id === 'fridge' ? '60%' : '80%'} />}
        <Image source={furniture[id]} style={s.background} resizeMode="contain" fadeDuration={0}/>
      </Tap>;
    })}
    <View style={{ position: 'absolute', left: pct(left - size / 2), bottom: pct(1 - base), width: pct(size), aspectRatio: 776 / 1448 }}>
      <Shadow feet />
      <Tap label="Say hello to Haru" onPress={hello} style={{ flex: 1 }}>
        <Animated.View style={{ flex: 1, transform: [{ translateY: Animated.add(hop, Animated.multiply(bob, -2.5)) }] }}>
          <Image source={icons.haru} style={s.background} resizeMode="contain" fadeDuration={0}/>
        </Animated.View>
      </Tap>
      {line !== '' && <View pointerEvents="none" style={s.speechWrap}>
        <View style={[s.speech, row, shadow]}>
          <T size={14} style={{ textAlign: 'center', flexShrink: 1 }}>{line}</T>
          <Mark name="heart" size={15} color="#f298ab"/>
          <View style={s.tail}/>
        </View>
      </View>}
    </View>
    {[[.31,.57,16],[.66,.71,13],[.39,.764,10],[.711,.612,9],[.292,.718,8]].map(([x,y,d], i) =>
      <Animated.View pointerEvents="none" key={i} style={{ position: 'absolute', left: pct(x), top: pct(y),
        opacity: bob.interpolate({ inputRange: [0,1], outputRange: i % 2 ? [1,.4] : [.38,1] }) }}>
        <Mark name="star" size={d} color="#fffde7"/>
      </Animated.View>)}
  </View>;
}

type Props = {
  save: Save; onPlay: (level: number) => void; onShop: () => void;
  onItem: (item: Item) => void; onSettings: () => void; compact: boolean; greeting: string;
};
export function Room({ save, onPlay, onShop, onSettings, onItem, compact, greeting }: Props) {
  const level = levels[save.completed];
  const ready = save.owned.length === catalogue.length;
  return <View style={{ flex: 1 }}>
    <View style={{ flex: 1, overflow: 'hidden', marginBottom: -23 }}>
      <RoomArt {...{ save, onItem, greeting }} />
      <View style={[row, s.hud, { paddingTop: compact ? 6 : 12 }, compact && { paddingHorizontal: 8, gap: 5 }]} pointerEvents="box-none">
        <View style={[row, s.badge, shadow]}>
          <Image source={require('../assets/icon.png')} style={s.avatar} />
          <T title size={compact ? 16 : 19}>Haru’s room</T>
        </View>
        <View style={{ flex: 1 }}/>
        <Money amount={coins(save)} pill/>
        <CircleButton onPress={onSettings} label="Settings" name="gear"/>
      </View>
    </View>
    <View style={[s.sheet, compact && { paddingVertical: 10, gap: 8 }]}>
      <View style={[row, { gap: 12 }]}>
        <View style={[s.topic, center, compact && { width: 52, height: 52, borderRadius: 17 }]}>
          <Icon name={level ? topicArt[level.topic] : 'cup'} size={compact ? 45 : 55}/>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T title size={compact ? 21 : 24}>{level ? level.title : 'All levels complete!'}</T>
          {level ? <View style={[row, { gap: 9 }]}>
            <T color={colors.muted} size={14}>{level.questions.length} questions</T>
            <View style={s.dot}/>
            <Money amount={level.reward} gain/>
          </View> : <T size={14} color={colors.muted}>{ready ? 'Every treasure is yours.' : 'Time for the finishing touches!'}</T>}
        </View>
      </View>
      {level ? <Button label={'Play level ' + (save.completed + 1)} mark="play" compact={compact} onPress={() => onPlay(save.completed)}/>
        : <Button label={ready ? 'Practice again' : 'Visit the shop'} mark={ready ? 'refresh' : 'heart'}
          onPress={ready ? () => onPlay(0) : onShop} compact={compact} />}
    </View>
  </View>;
}

const s = StyleSheet.create({
  background: { width: '100%', height: '100%' },
  hud: { justifyContent: 'space-between', gap: 8, paddingHorizontal: 13 },
  badge: { backgroundColor: '#fffbf4', borderColor: '#eed9ec', borderWidth: 1.5, borderRadius: 26,
    height: 44, paddingRight: 14, paddingLeft: 2, gap: 7 },
  avatar: { width: 37, height: 37, borderRadius: 21, borderColor: '#d5b0df', borderWidth: 1 },
  speechWrap: { position: 'absolute', width: 224, bottom: '104%', alignSelf: 'center', alignItems: 'center' },
  speech: { backgroundColor: '#fffdf7', borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9, gap: 5 },
  tail: { width: 12, height: 12, backgroundColor: '#fffdf7', position: 'absolute',
    bottom: -5, left: '49%', transform: [{ rotate: '45deg' }] },
  sheet: { paddingHorizontal: 21, paddingTop: 19, paddingBottom: 16, gap: 15, backgroundColor: colors.paper,
    borderTopLeftRadius: 30, borderTopRightRadius: 30, borderTopWidth: 3, borderColor: '#fffef8',
    boxShadow: '0px -3px 12px rgba(105,50,88,.13)' },
  topic: { borderRadius: 21, backgroundColor: '#f2e5fa', width: 66, height: 66 },
  dot: { width: 4, height: 4, borderRadius: 4, backgroundColor: '#c8b1c8' },
});
