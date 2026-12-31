import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { catalogue, coins, type Item, type Save } from './game';
import { levels } from './levels';
import { center, colors, furniture, Icon, Mark, Meter, Money, row, shadow, T, Tap, topicArt } from './ui';

export type Tab = 'home' | 'levels' | 'shop';

export function Tabs({ value, go, compact }: { value: Tab; go: (t: Tab) => void; compact: boolean }) {
  return <View style={[s.tabs, row, { paddingVertical: compact ? 5 : 8 }]}>
    {(['home', 'levels', 'shop'] as const).map(tab => {
      const active = value === tab;
      const label = { home: 'Home', levels: 'Levels', shop: 'Shop' }[tab];
      return <Tap key={tab} selected={active} label={label} onPress={() => go(tab)}
        style={[{ flex: 1 }, center]}>
        <View style={[center, s.tab, active && { backgroundColor: '#f2e4fe' }]}>
          <Icon name={tab} size={compact ? 32 : 39}/>
          <T title size={15} color={active ? '#7644ac' : '#83647e'}>{label}</T>
        </View>
      </Tap>;
    })}
  </View>;
}

function Heading({ save, tab, compact }: { save: Save; tab: Exclude<Tab,'home'>; compact: boolean }) {
  const shop = tab === 'shop';
  const [current, total] = shop ? [save.owned.length, catalogue.length] : [save.completed, levels.length];
  return <View style={{ paddingHorizontal: 20, paddingTop: compact ? 14 : 22, paddingBottom: 14, gap: 12 }}>
    <View style={[row, { gap: 10 }]}>
      <Icon name={tab} size={compact ? 42 : 54}/>
      <View style={{ flex: 1 }}>
        <T size={compact ? 25 : 30} title>{shop ? 'Room shop' : 'Levels'}</T>
        <T color={colors.muted} size={14}>{current} of {total} {shop ? 'items owned' : 'completed'}</T>
      </View>
      <Money amount={coins(save)} pill/>
    </View>
    <Meter value={current} max={total}/>
  </View>;
}

export function Levels({ save, play, compact }: { save: Save; play: (level: number) => void; compact: boolean }) {
  const [scroll, setScroll] = useState<React.ElementRef<typeof ScrollView> | null>(null);
  const [target, setTarget] = useState(0);
  const focus = Math.min(levels.length - 1, save.completed);
  React.useEffect(() => {
    if (scroll && target) scroll.scrollTo({ y: Math.max(0, target - 88), animated: false });
  }, [scroll, target]);
  return <View style={{ flex: 1 }}>
    <Heading save={save} tab="levels" compact={compact}/>
    <ScrollView ref={setScroll} contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
      {levels.map((level, n) => {
        const done = n < save.completed;
        const locked = n > save.completed;
        return <View key={level.title} onLayout={e => {
          if (n === focus) setTarget(e.nativeEvent.layout.y);
        }}>
          <Tap label={'Level ' + (n + 1) + ', ' + level.title + (done ? ', practice' : locked ? ', locked' : '')}
            onPress={() => play(n)} disabled={locked}
            style={[s.tile, row, shadow, !done && !locked && s.current, locked && s.locked]}>
            <View style={[center, s.badge, done && { backgroundColor: '#ddefdf' }]}>
              <Icon name={topicArt[level.topic]} size={44}/>
            </View>
            <View style={{ flex: 1 }}>
              <T size={13} color={done ? colors.mint : colors.plum}>
                Level {n + 1}{done ? '  ·  Practice' : ''}
              </T>
              <T title size={compact ? 17 : 19}>{level.title}</T>
              {done ? <T color={colors.mint} size={13}>Reward collected</T> : <Money amount={level.reward} small gain/>}
            </View>
            <View style={[center, s.side, done && { backgroundColor: '#e0f4e8' }, locked && { backgroundColor: '#eee4f3' }]}>
              <Mark name={locked ? 'lock' : done ? 'tick' : 'play'} size={19} color={locked ? '#a38aa9' : done ? colors.mint : 'white'}/>
            </View>
          </Tap>
        </View>;
      })}
    </ScrollView>
  </View>;
}

export function Shop({ save, onItem, compact }: { save: Save; onItem: (item: Item) => void; compact: boolean }) {
  const [filter, setFilter] = useState<'All' | 'Owned'>('All');
  const items = catalogue.filter(item => filter === 'All' || save.owned.includes(item.id));
  return <View style={{ flex: 1 }}>
    <Heading save={save} tab="shop" compact={compact}/>
    <View style={[row, { gap: 8, marginHorizontal: 18, marginBottom: 8 }]}>
      {(['All','Owned'] as const).map(label => <Tap key={label} onPress={() => setFilter(label)}
        selected={label === filter} style={[center, s.filter, label === filter && { backgroundColor: colors.purple }]}>
        <T title size={16} color={label === filter ? 'white' : colors.plum}>{label}</T>
      </Tap>)}
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.grid}>
      {items.map(item => {
        const owned = save.owned.includes(item.id);
        const stored = save.hidden.includes(item.id);
        const enough = coins(save) >= item.price;
        return <Tap key={item.id} label={item.name + (owned ? stored ? ', stored' : ', in room' : ', ' + item.price + ' coins')}
          onPress={() => onItem(item)} style={[s.product, shadow]}>
          <View style={s.image}><Image source={furniture[item.id]} style={{ width: "100%", height: "100%" }} resizeMode="contain" fadeDuration={0}/></View>
          <T title size={compact ? 15 : 17} style={{ textAlign: 'center' }}>{item.name}</T>
          <View style={[row, center, s.price, owned ? { backgroundColor: stored ? colors.lilac : '#e0f3e5' } :
            { backgroundColor: enough ? '#ffe6a7' : '#fff2d6' }]}>
            {owned ? <>
              {!stored && <Mark name="tick" color={colors.mint} size={14}/>}
              <T color={stored ? colors.plum : colors.mint} size={12}>{stored ? 'Stored' : 'In room'}</T>
            </> : <Money amount={item.price} small/>}
          </View>
        </Tap>;
      })}
      {!items.length && <View style={[center, { width: '100%', paddingTop: 48, gap: 12 }]}>
        <Icon name="shop" size={80}/>
        <T title size={22}>Your collection is empty</T>
        <T color={colors.muted} style={{ textAlign: 'center' }}>Earn coins in Levels, then choose something for Haru’s room.</T>
      </View>}
    </ScrollView>
  </View>;
}

const s = StyleSheet.create({
  tabs: { backgroundColor: '#fffdf8', borderTopWidth: 1.5, borderColor: '#f0e3df', paddingHorizontal: 8 },
  tab: { minWidth: '74%', paddingVertical: 4, borderRadius: 22, gap: 1 },
  list: { paddingHorizontal: 17, paddingTop: 5, paddingBottom: 23, gap: 12 },
  tile: { paddingHorizontal: 14, paddingVertical: 13, backgroundColor: colors.paper, borderWidth: 2,
    borderColor: '#efdded', borderRadius: 24, gap: 12 },
  current: { borderColor: '#b687e2', backgroundColor: '#fffcf5' },
  locked: { backgroundColor: '#f9f3fb', borderColor: '#e9ddee' },
  badge: { borderRadius: 17, width: 51, height: 51, backgroundColor: '#efe2fc' },
  side: { backgroundColor: '#9762cf', borderRadius: 20, width: 35, height: 35 },
  filter: { minHeight: 40, paddingHorizontal: 21, borderRadius: 24, backgroundColor: '#fffaf7' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    paddingHorizontal: 13, paddingTop: 5, paddingBottom: 20, rowGap: 13 },
  product: { borderRadius: 20, width: '32%', backgroundColor: colors.paper, paddingHorizontal: 3, paddingTop: 6,
    paddingBottom: 10, alignItems: 'center', gap: 5, borderWidth: 1.3, borderColor: '#eedee8' },
  image: { width: '87%', aspectRatio: 1, maxWidth: 127 },
  price: { gap: 3, paddingHorizontal: 9, borderRadius: 15, minHeight: 27, minWidth: '70%' },
});
