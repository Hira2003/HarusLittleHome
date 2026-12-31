import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import notices from './src/notices.json';
import { useSave } from './src/useSave';
import { advance, answer, catalogue, coins, lastQuestion, startRound, type Item, type Round } from './src/game';
import { Room } from './src/Room';
import { Levels, Shop, Tabs, type Tab } from './src/Lists';
import { Quiz, Results } from './src/Quiz';
import { Button, center, CircleButton, colors, furniture, Icon, Money, row, T, Tap } from './src/ui';

type Dialog = 'credits' | 'settings' | 'reset' | 'exit' | Item | null;
export default function App() {
  return <SafeAreaProvider>
    <StatusBar style="dark"/>
    <Game/>
  </SafeAreaProvider>;
}

function Game() {
  const [fonts, fontError] = useFonts({ Baloo: Baloo2_800ExtraBold, Nunito: Nunito_800ExtraBold });
  const { save, dispatch, problem, retry } = useSave();
  const [tab, setTab] = useState<Tab>('home');
  const [round, setRound] = useState<Round | null>(null);
  const [results, setResults] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [greeting, setGreeting] = useState('Let’s make it cozy!');
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom;
  const frameWidth = Math.min(width - insets.left - insets.right, 520, Math.max(310, available * 0.6));
  const compact = available < 738 || frameWidth < 363;

  function go(next: Tab, message = '') {
    setGreeting(message);
    setRound(null);
    setResults(false);
    setTab(next);
    setDialog(null);
  }
  function play(n: number) {
    if (!save) return;
    const next = startRound(save, n);
    if (!next) return;
    setDialog(null);
    setResults(false);
    setRound(next);
  }
  function choose(i: number) {
    if (!round) return;
    const next = answer(round, i);
    if (next.solved && lastQuestion(next) && !next.practice) {
      dispatch({ type: 'finish', level: next.level });
    }
    setRound(next);
  }
  function exitQuiz() {
    if (round && round.solved && lastQuestion(round)) setResults(true);
    else setDialog('exit');
  }
  function back() {
    if (dialog) setDialog(null);
    else if (round && !results) exitQuiz();
    else if (round || tab !== 'home') go('home');
    else return false;
    return true;
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', back);
    return () => sub.remove();
  });

  if ((!fonts && !fontError) || !save) {
    return <View style={[s.canvas, center, { padding: 26, gap: 18 }]}>
      <Icon name="home" size={96}/>
      {problem === 'read' ? <>
        <T style={s.middle}>Your saved room couldn’t be opened.</T>
        <Button label="Try again" onPress={retry}/>
        {dialog === 'reset' && <T style={s.middle}>Starting over will erase your saved game.</T>}
        <Button secondary label={dialog === 'reset' ? 'Erase and start over' : 'Start over'} onPress={() => {
          if (dialog !== 'reset') setDialog('reset');
          else { dispatch({ type: 'reset' }); setDialog(null); }
        }}/>
      </> : <ActivityIndicator color={colors.purple}/>}
    </View>;
  }

  const item = typeof dialog === 'object' ? dialog : null;
  const owned = item && save.owned.includes(item.id);
  const stored = item && save.hidden.includes(item.id);
  const balance = coins(save);
  const close = () => setDialog(null);
  function changeItem() {
    if (!item || !save) return;
    if (!owned && balance < item.price) { play(save.completed); return; }
    const type = !owned ? 'buy' : stored ? 'place' : 'store';
    dispatch({ type, id: item.id });
    go('home', type === 'buy' && save.owned.length + 1 === catalogue.length ? 'Our home is complete!' :
      type === 'store' ? 'Tucked away!' : 'It looks lovely here!');
  }

  const scrollHome = available < 515 && !round && tab === 'home';
  const frameHeight = scrollHome ? 580 : Math.min(available, frameWidth * 2.28);
  const content = <LinearGradient colors={['#f2e3fc','#fff5ed']} style={[s.frame, { width: frameWidth, height: frameHeight }]}>
    <View style={{ flex: 1 }} accessibilityElementsHidden={!!dialog} importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}>
      {problem === 'write' && <Tap style={s.warning} onPress={retry}>
        <T size={14} style={s.middle}>Progress hasn’t saved. Tap to retry.</T>
      </Tap>}
      {round ? results ?
        <Results round={round} balance={balance} onShop={() => go('shop')} onHome={() => go('home')}
          onNext={() => play(round.level + 1)}/> :
        <Quiz key={round.level} round={round} compact={compact} choose={choose} exit={exitQuiz}
          next={() => lastQuestion(round) ? setResults(true) : setRound(advance(round))}/> :
        <>
          {tab === 'home' && <Room save={save} compact={compact} greeting={greeting} onPlay={play} onShop={() => go('shop')}
            onItem={setDialog} onSettings={() => setDialog('settings')}/>}
          {tab === 'levels' && <Levels save={save} play={play} compact={compact}/>}
          {tab === 'shop' && <Shop save={save} onItem={setDialog} compact={compact}/>}
          <Tabs value={tab} go={go} compact={compact}/>
        </>}
    </View>
    {dialog && <View style={[StyleSheet.absoluteFill, center, s.overlay]} accessibilityViewIsModal>
      <Tap label="Dismiss" onPress={close} style={StyleSheet.absoluteFill}><View/></Tap>
      <ScrollView style={s.modal} contentContainerStyle={s.modalContents} bounces={false}>
        <View style={[row, { width: '100%', gap: 8 }]}>
          <T title size={24} style={{ flex: 1 }}>{item ? item.name : dialog === 'settings' ? 'Settings' :
            dialog === 'exit' ? 'Leave this quiz?' : dialog === 'credits' ? 'Credits' : 'Start over?'}</T>
          <CircleButton label="Close" onPress={close} name="close"/>
        </View>
        {item && <>
          <View style={s.preview}><Image source={furniture[item.id]} style={{ width: "100%", height: "100%" }} resizeMode="contain" fadeDuration={0}/></View>
          <T style={s.middle} color={colors.muted}>{item.note}</T>
          {owned ? <T color={colors.plum}>{stored ? 'In storage' : 'In Haru’s room'}</T> :
            <View style={[row, { gap: 20 }]}>
              <View style={center}><T color={colors.muted} size={13}>Price</T><Money amount={item.price}/></View>
              <View style={center}><T color={colors.muted} size={13}>Your coins</T><Money amount={balance}/></View>
            </View>}
          {!owned && balance < item.price && <T color="#9f5365" style={s.middle}>
            You need {item.price - balance} more coins.
          </T>}
          <Button label={owned ? stored ? 'Put in room' : 'Put away' : balance >= item.price ?
            'Buy & place' : 'Play level ' + (save.completed + 1)} onPress={changeItem} compact={compact}/>
          {owned && <T size={13} color={colors.muted} style={s.middle}>Move it in and out for free in Shop → Owned.</T>}
        </>}
        {dialog === 'settings' && <>
          <Icon name="home" size={74}/>
          <T title size={22}>Haru’s Little Home</T>
          <T color={colors.muted} style={s.middle}>
            Solve three questions to finish a level. Spend your coins in the shop. Tap a piece of furniture to put it away.
          </T>
          <T size={14} color={colors.muted}>Progress saves on this device.</T>
          <Button secondary compact label={save.motion ? 'Animations on' : 'Animations off'} onPress={() => dispatch({ type: 'motion' })}/>
          <View style={[row, { gap: 24 }]}>
            <Tap onPress={() => setDialog('credits')} style={[center, { minHeight: 44 }]}>
              <T color={colors.plum}>Credits</T>
            </Tap>
            <Tap onPress={() => setDialog('reset')} style={[center, { minHeight: 44 }]}>
              <T color="#ab5260">Reset progress</T>
            </Tap>
          </View>
        </>}
        {dialog === 'credits' && <>
          <T title size={19}>Haru’s Little Home · 1.0</T>
          <T color={colors.muted}>Made with React Native and Expo. The typefaces are Baloo 2 and Nunito.</T>
          {Object.entries(notices).map(([name, text]) => <View key={name} style={{ width: '100%', gap: 6 }}>
            <T title size={15}>{name}</T>
            <T size={12} color={colors.muted}>{text}</T>
          </View>)}
        </>}
        {dialog === 'exit' && <>
          <T style={s.middle}>You’ll restart this level from question one. Your coins and room are safe.</T>
          <Button label="Keep playing" onPress={close}/>
          <Button secondary label="Leave level" onPress={() => go(tab)}/>
        </>}
        {dialog === 'reset' && <>
          <T style={s.middle}>This erases all completed levels, coins and furniture on this device.</T>
          <Button label="Keep my room" onPress={close}/>
          <Button secondary label="Erase progress" onPress={() => { dispatch({ type: 'reset' }); go('home', 'A fresh start!'); }}/>
        </>}
      </ScrollView>
    </View>}
  </LinearGradient>;

  return <View style={[s.canvas, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
    {scrollHome
      ? <ScrollView contentContainerStyle={center}>{content}</ScrollView>
      : content}
  </View>;
}

const s = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: '#f1e0f5', alignItems: 'center', justifyContent: 'center' },
  frame: { overflow: 'hidden' },
  warning: { paddingVertical: 8, backgroundColor: '#ffdbbb' },
  overlay: { padding: 21, backgroundColor: 'rgba(54,30,70,0.43)' },
  modal: { width: '100%', maxWidth: 365, maxHeight: '100%', flexGrow: 0, backgroundColor: colors.paper, borderRadius: 29 },
  modalContents: { padding: 22, gap: 15, alignItems: 'center' },
  preview: { width: '55%', maxWidth: 185, aspectRatio: 1 },
  middle: { textAlign: 'center' },
});
