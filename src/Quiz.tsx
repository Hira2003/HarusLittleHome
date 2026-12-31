import React, { useEffect, useRef } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { levels } from './levels';
import { lastQuestion, type Round } from './game';
import { Button, center, CircleButton, colors, Icon, icons, Mark, Meter, Money, row, shadow, T, Tap, topicArt } from './ui';

type Props = {
  round: Round;
  compact: boolean;
  choose: (n: number) => void;
  next: () => void;
  exit: () => void;
};

export function Quiz({ round, choose, next, exit, compact }: Props) {
  const { level, step, misses, solved, practice } = round;
  const { title, topic, questions, reward } = levels[level];
  const q = questions[step];
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  useEffect(() => {
    if (solved) scroll.current?.scrollToEnd({ animated: false });
    else if (!misses.length) scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step, misses.length, solved]);

  return <View style={{ flex: 1, paddingHorizontal: compact ? 15 : 21 }}>
    <View style={[row, { gap: 12, paddingTop: 13, paddingBottom: 13 }]}>
      <CircleButton name="close" label="Leave quiz" onPress={exit}/>
      <View style={{ flex: 1, gap: 3 }}>
        <T color={colors.plum} size={13}>{practice ? 'Practice' : 'Level ' + (level + 1)}</T>
        <T size={20} title>{title}</T>
      </View>
      {!practice && <Money amount={reward} gain pill/>}
    </View>
    <View style={{ marginBottom: 5 }}><Meter max={questions.length} value={step + 1}/></View>
    <ScrollView ref={scroll} showsVerticalScrollIndicator={false} style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: compact ? 13 : 22, paddingBottom: 13, gap: compact ? 10 : 16 }}>
      <View style={[s.card, shadow, { padding: compact ? 16 : 21 }]}>
        <View style={[row, { gap: 11, marginBottom: 12 }]}>
          <Icon name={topicArt[topic]} size={compact ? 42 : 51}/>
          <View style={{ flex: 1 }}>
            <T color={colors.plum} size={14}>{topic}</T>
            <T size={13} color={colors.muted}>Question {step + 1} of {questions.length}</T>
          </View>
        </View>
        <T title size={compact ? 21 : 24} style={{ lineHeight: compact ? 26 : 30 }}>{q.prompt}</T>
      </View>
      <View style={{ gap: 11 }}>
        {q.choices.map((option, i) => {
          const correct = solved && i === q.correct;
          const missed = misses.includes(i);
          const tint = correct ? '#4b9c77' : missed ? '#d57076' : '#9262bd';
          return <Tap key={i} label={option} onPress={() => choose(i)} disabled={solved || missed}
            style={[s.answer, row, shadow, compact && { minHeight: 54 }, (correct || missed) && {
              backgroundColor: correct ? '#e1f8e9' : '#ffefed', borderColor: tint, boxShadow: 'none',
            }]}>
            <View style={[s.letter, center, (correct || missed) && { backgroundColor: tint }]}>
              {correct || missed ? <Mark name={correct ? 'tick' : 'close'} color="white" size={19}/> :
                <T size={17} title color={tint}>{'ABC'[i]}</T>}
            </View>
            <T size={compact ? 16 : 17} style={{ flex: 1 }} color={missed ? '#9b525c' : colors.ink}>{option}</T>
          </Tap>;
        })}
      </View>
      <View style={[row, { gap: 12, paddingTop: 4 }]} accessibilityLiveRegion="polite">
        <Image source={icons.haru} style={s.haru} resizeMode="contain"/>
        <View style={[s.hint, { backgroundColor: solved ? '#e2f4e5' : '#fffaf4' }]}>
          {solved ? <>
            <T title color={colors.mint} size={18}>That’s right!</T>
            <T color="#385f52" size={15}>{q.why}</T>
          </> : <T color={misses.length ? '#a35665' : colors.muted} size={15}>
            {misses.length ? (practice ? 'Try another answer.' : 'Try again. You can still earn the full reward!') :
             practice ? 'Practice round. Your coins stay the same.' : 'Pick an answer. Take your time!'}
          </T>}
        </View>
      </View>
    </ScrollView>
    {solved && <View style={{ paddingTop: 8, paddingBottom: 16 }}>
      <Button label={lastQuestion(round) ? 'See results' : 'Next question'} onPress={next} compact={compact}/>
    </View>}
  </View>;
}

export function Results({ round, balance, onShop, onNext, onHome }: {
  round: Round; balance: number; onShop: () => void; onNext: () => void; onHome: () => void;
}) {
  const level = levels[round.level];
  const final = !levels[round.level + 1];
  return <ScrollView contentContainerStyle={[center, { flexGrow: 1, padding: 22, gap: 22 }]}>
    <View style={[s.card, shadow, { alignItems: 'center', padding: 23, alignSelf: 'stretch', gap: 12 }]}>
      <View style={[row, { gap: 12 }]}>
        <Mark name="star" size={30} color="#f1b946"/><Icon name="cup" size={111}/><Mark name="star" size={30} color="#f1b946"/>
      </View>
      <T title size={29} style={s.middle}>{round.practice ? 'Practice complete!' : final ? 'All levels complete!' : 'Level ' + (round.level + 1) + ' complete!'}</T>
      <T color={colors.muted} style={s.middle}>{level.title} · {level.questions.length} questions solved</T>
      {round.practice ? <T color={colors.plum}>You’ve already earned this reward.</T> :
        <View style={[row, s.prize]}>
          <Icon name="coin" size={48}/>
          <T title size={30} color="#8a552d">+{level.reward} coins</T>
        </View>}
      <T color={colors.muted}>Your balance is {balance} coins.</T>
    </View>
    {!round.practice && <Button label="Visit the shop" mark="heart" onPress={onShop}/>}
    {!final && <Button label={'Play level ' + (round.level + 2)} mark="play" onPress={onNext} secondary={!round.practice}/>}
    <Tap onPress={onHome} style={[row, center, { minHeight: 46, gap: 7 }]}>
      <Icon name="home" size={30}/><T title size={19} color={colors.plum}>Back home</T>
    </Tap>
  </ScrollView>;
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderWidth: 1.5, borderColor: '#e8d5ec', borderRadius: 26 },
  answer: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 19, borderWidth: 1.5,
    gap: 12, borderColor: '#e6d5ed', minHeight: 62, backgroundColor: '#fffcfb' },
  letter: { backgroundColor: colors.lilac, width: 34, height: 34, borderRadius: 13 },
  hint: { borderRadius: 18, flex: 1, padding: 13, gap: 3 },
  haru: { width: 48, height: 89 },
  middle: { textAlign: 'center' },
  prize: { paddingHorizontal: 17, gap: 6, paddingVertical: 6, borderRadius: 33, backgroundColor: '#fff0c6' },
});
