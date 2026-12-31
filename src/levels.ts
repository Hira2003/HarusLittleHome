export type Topic = 'Computer science' | 'Artificial intelligence' | 'Electronics';
export type Question = {
  prompt: string;
  choices: [string, string, string];
  correct: 0 | 1 | 2;
  why: string;
};
export type Level = {
  title: string;
  topic: Topic;
  reward: number;
  questions: Question[];
};

const q = (prompt: string, choices: Question['choices'], correct: Question['correct'], why: string): Question =>
  ({ prompt, choices, correct, why });

export const levels: Level[] = [
  {
    title: 'Computer basics', topic: 'Computer science', reward: 25,
    questions: [
      q('Haru wants to type her name. What should she use?',
        ['A monitor', 'A keyboard', 'A printer'], 1,
        'A keyboard sends each letter you press to the computer.'),
      q('Which part shows Haru the photos on her computer?',
        ['The screen', 'The mouse', 'The microphone'], 0,
        'The screen displays pictures, videos and text.'),
      q('Which of these can store a file after the computer shuts down?',
        ['A speaker', 'A webcam', 'An SSD'], 2,
        'An SSD keeps saved files even when the power is off.'),
    ],
  },
  {
    title: 'Meet AI', topic: 'Artificial intelligence', reward: 30,
    questions: [
      q('What does AI stand for?',
        ['Automatic Input', 'Audio Interface', 'Artificial Intelligence'], 2,
        'Artificial intelligence helps computers do tasks like recognizing voices.'),
      q('Which task is a good fit for an AI model?',
        ['Spotting cats in photos', 'Giving a lamp power', 'Holding up a shelf'], 0,
        'An image model can learn what cats look like from examples.'),
      q('Haru wants AI to tell cats from dogs. Which examples would help most?',
        ['Only photos of trees', 'Photos labeled cat or dog', 'A list of toy prices'], 1,
        'Labels tell the model which examples are cats and which are dogs.'),
    ],
  },
  {
    title: 'Light it up', topic: 'Electronics', reward: 40,
    questions: [
      q('Which part supplies energy to a small flashlight?',
        ['A battery', 'A switch', 'A wire'], 0,
        'A battery turns stored chemical energy into electrical energy.'),
      q('Which part is made to give off light when current flows through it?',
        ['A resistor', 'An LED', 'A push button'], 1,
        'LED means light-emitting diode. Current in the right direction makes it glow.'),
      q('Haru opens the only switch in a simple lamp circuit. What happens?',
        ['The lamp gets brighter', 'The battery charges', 'The lamp turns off'], 2,
        'Opening the switch breaks the path, so current stops flowing.'),
    ],
  },
  {
    title: 'A little code', topic: 'Computer science', reward: 50,
    questions: [
      q('Haru needs to keep track of her coin count in code. What can hold that value?',
        ['A comment', 'A variable', 'A keyboard shortcut'], 1,
        'A variable gives a name to a value, like the number of coins in a wallet.'),
      q('A loop gives Haru 2 stars each time. How many stars does it give in 4 runs?',
        ['6 stars', '4 stars', '8 stars'], 2,
        'The loop adds 2 four times. That gives 2 + 2 + 2 + 2 = 8.'),
      q('Which condition lets Haru buy an item she can afford, even with exactly enough coins?',
        ['coins >= price', 'coins < price', 'coins > price'], 0,
        'The >= operator includes equality. A 25-coin table can be bought with exactly 25 coins.'),
    ],
  },
  {
    title: 'Teaching a model', topic: 'Artificial intelligence', reward: 60,
    questions: [
      q('A photo is tagged “kitten.” What is the word “kitten” in this training example?',
        ['A pixel', 'A filter', 'A label'], 2,
        'A label names the answer the model should learn to predict.'),
      q('Which set should Haru use to teach the model its patterns?',
        ['The training set', 'The final test set', 'The results chart'], 0,
        'The training set is used for learning. Unseen test examples help measure how well it worked.'),
      q('Why should Haru test on new photos?',
        ['To make files smaller', 'To check if learning carries over', 'To give every photo the same label'], 1,
        'Good results on unseen photos suggest the model learned patterns it can reuse.'),
    ],
  },
  {
    title: 'Circuit pieces', topic: 'Electronics', reward: 70,
    questions: [
      q('Which component can limit the current through an LED when connected in series?',
        ['A second battery', 'A resistor', 'A closed switch'], 1,
        'A suitable series resistor keeps the LED current within its rated range.'),
      q('What unit do we use to measure resistance?',
        ['Volts', 'Amperes', 'Ohms'], 2,
        'Resistance is measured in ohms (Ω). Volts measure voltage and amperes measure current.'),
      q('If the voltage stays the same and resistance doubles, what happens to the current?',
        ['It halves', 'It doubles', 'It stays the same'], 0,
        'Ohm’s law says I = V / R. Doubling the denominator halves the current.'),
    ],
  },
  {
    title: 'Bits & logic', topic: 'Computer science', reward: 80,
    questions: [
      q('How many different values can a single bit have?',
        ['8', '2', '10'], 1,
        'A bit is one binary digit. It can be either 0 or 1.'),
      q('What is the binary number 101 in decimal?',
        ['3', '4', '5'], 2,
        'From left to right, the places are 4, 2 and 1. Only 4 and 1 are switched on.'),
      q('A lamp turns on if it is dark AND Haru is home. It is dark, but Haru is out. Is it on?',
        ['No', 'Yes', 'Only for a second'], 0,
        'AND needs both conditions to be true. Here only the first condition is true.'),
    ],
  },
  {
    title: 'Clever predictions', topic: 'Artificial intelligence', reward: 90,
    questions: [
      q('A model guesses the correct pet in 8 of 10 photos. What is its accuracy?',
        ['80%', '20%', '8%'], 0,
        'Accuracy is correct predictions divided by all predictions. Here 8 / 10 = 80%.'),
      q('Of 5 photos marked “cat” by a model, 4 really show cats. What is its cat precision?',
        ['20%', '100%', '80%'], 2,
        'Precision asks how many predicted cats were real cats. Here 4 out of 5 were right.'),
      q('There are 10 real cat photos. Haru’s model finds 7. What is its cat recall?',
        ['30%', '70%', '100%'], 1,
        'Recall asks how many real cats the model found. It found 7 of 10 and missed 3.'),
    ],
  },
  {
    title: 'A smarter home', topic: 'Electronics', reward: 100,
    questions: [
      q('Haru wants her night-light to turn on at sunset. What should it measure?',
        ['Room temperature', 'Sound level', 'Ambient light'], 2,
        'A light sensor can tell the controller when the room gets dark.'),
      q('Which part can run a program that reads a sensor and controls a lamp?',
        ['A microcontroller', 'A push button', 'A capacitor'], 0,
        'A microcontroller runs instructions and can use an input reading to change an output.'),
      q('A fan turns on above 28 °C and off below 25 °C. It is running at 30 °C. What happens as the room cools to 26 °C?',
        ['It switches off', 'It keeps running', 'It turns on and off rapidly'], 1,
        'It stays on until the room drops below 25 °C. Two thresholds help prevent rapid switching.'),
    ],
  },
];
