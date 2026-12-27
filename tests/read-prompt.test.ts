import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPrompt } from '../src/lib/beep/read-prompt.ts';
import type { Focus, Reading } from '../src/lib/beep/read-prompt.ts';

function reads(text: string, expected: Reading, options: { focus?: Focus; title?: boolean; place?: boolean } = {}) {
  test(`"${text}"`, () => assert.deepEqual(readPrompt(text, options), expected));
}

/* Mission 1: a hero */
const hero = { focus: 'hero' as const };
reads('Make me a giant purple dragon', { hero: 'dragon', colour: 'purple', size: 'giant' }, hero);
reads('a dragon that is blue and tiny', { hero: 'dragon', colour: 'blue', size: 'tiny' }, hero);
reads('make it blue', { colour: 'blue' }, hero);
reads('Make it bigger and green', { colour: 'green', size: 'bigger' }, hero);
reads('i want a cat thats pink and big', { hero: 'cat', colour: 'pink', size: 'giant' }, hero);
reads('I want my hero to be a small yellow frog', { hero: 'frog', colour: 'yellow', size: 'tiny' }, hero);
reads('a giant red dragon with tiny wings', { hero: 'dragon', colour: 'red', size: 'giant' }, hero);
reads('dont use red. use green', { colour: 'green' }, hero);
reads('a drgon thats bleu', { hero: 'dragon', colour: 'blue' }, hero);
reads('i want a unicon its purpel', { hero: 'unicorn', colour: 'purple' }, hero);
reads('a dinosor. it should be orange. make it huge!', { hero: 'dino', colour: 'orange', size: 'giant' }, hero);
reads('T-Rex but small', { hero: 'dino', size: 'tiny' }, hero);
reads('a cat called Tiger who is red', { hero: 'cat', colour: 'red' }, hero);
reads('not a cat, a frog', { hero: 'frog' }, hero);
reads("don't make it blue, make it pink", { colour: 'pink' }, hero);
reads('change my cat into a robot', { hero: 'robot' }, hero);
reads('a black bunny', { hero: 'bunny', missingPaint: 'black' }, hero);
reads('a rainbow alien from space', { hero: 'alien', colour: 'rainbow', place: 'space' }, hero);
reads('something really cool and funny from my friend', {}, hero);
reads('', {}, hero);

/* Mission 1: capes and powers */
reads('Make me a giant purple dragon with a red cape and super speed', { hero: 'dragon', colour: 'purple', size: 'giant', cape: 'red', power: 'speed' }, hero);
reads('a cat with a gold cape', { hero: 'cat', cape: 'yellow' }, hero);
reads('a red cape on a blue frog', { hero: 'frog', colour: 'blue', cape: 'red' }, hero);
reads('green dinosaur, the cape is orange', { hero: 'dino', colour: 'green', cape: 'orange' }, hero);
reads('a pink bunny with a cape', { hero: 'bunny', colour: 'pink', wantsCape: true }, hero);
reads('a robot without a cape', { hero: 'robot', cape: 'none' }, hero);
reads('make the cape rainbow', { cape: 'rainbow' }, hero);
reads('purple alien with a black cape', { hero: 'alien', colour: 'purple', missingPaint: 'black', wantsCape: true }, hero);
reads('a really fast cat', { hero: 'cat', power: 'speed' }, hero);
reads('a unicorn with magnetic powers', { hero: 'unicorn', power: 'magnet' }, hero);
reads('give it a forcefield', { power: 'shield' }, hero);
reads('a dragon with a blue bubble shield', { hero: 'dragon', colour: 'blue', power: 'shield' }, hero);
reads('a flying cat with laser eyes', { hero: 'cat', missingPower: 'flying' }, hero);
reads('a dragon that lives in a cave', { hero: 'dragon' }, hero);
reads('asdf qwerty zzz', {}, hero);

/* Mission 2: things to catch */
const item = { focus: 'item' as const };
reads('Drop lots of giant cookies', { item: 'cookie', amount: 'lots', itemSize: 'giant' }, item);
reads('a few tiny strawberries please', { item: 'strawberry', amount: 'few', itemSize: 'tiny' }, item);
reads('make diamonds fall from the sky, loads of them', { item: 'gem', amount: 'lots' }, item);
reads('100 hearts', { item: 'heart', amount: 'lots' }, item);
reads('more bananas, and make them bigger', { item: 'banana', amount: 'more', itemSize: 'bigger' }, item);
reads('some pizza slices that are small', { item: 'pizza', amount: 'some', itemSize: 'tiny' }, item);
reads('make things fall', {}, item);
reads('take the cake', { item: 'cupcake' }, item);

/* Mission 3: a world */
reads('My game is set in the jungle at night', { place: 'jungle', time: 'night' });
reads('under the sea on a sunny morning', { place: 'ocean', time: 'day' });
reads('snowy mountains in the dark', { place: 'snow', time: 'night' });
reads('on the moon', { place: 'space' });
reads('turn the light on right now', {});

/* Mission 4: trouble */
const baddie = { focus: 'baddie' as const };
reads('Add a few ghosts. If a ghost touches me I lose a life', { baddie: 'ghost', baddieAmount: 'few', hitRule: 'life' }, baddie);
reads('lots of stinky socks and if they hit you then you get dizzy', { baddie: 'sock', baddieAmount: 'lots', hitRule: 'dizzy' }, baddie);
reads('storm clouds, when one gets me I shrink', { baddie: 'cloud', hitRule: 'shrink' }, baddie);
reads('5 spiky balls and i lose 10 points', { baddie: 'spike', baddieAmount: 'some', hitRule: 'points' }, baddie);
reads("don't touch the meteors or you get small", { baddie: 'meteor', hitRule: 'shrink' }, baddie);
reads('no baddies', { baddie: 'none' }, baddie);
reads('ghosts and if they catch me i die', { baddie: 'ghost', hitRule: 'life' }, baddie);
reads('a slime that takes one of my lives', { baddie: 'slime', hitRule: 'life' }, baddie);
reads('one meteor. it makes me dizzy', { baddie: 'meteor', baddieAmount: 'few', hitRule: 'dizzy' }, baddie);

/* Mission 5: a fix */
reads("It's too fast and my hero is upside down", { speedChange: 'slower', upsideDown: false });
reads('make it slower and flip my hero the right way up', { speedChange: 'slower', upsideDown: false });
reads('Slow the game down a lot. 3 lives, 10 points each and level up every 5 catches', { speedChange: 'slower', lives: 3, points: 10, levelEvery: 5 });
reads('the game is really fast', { speedChange: 'slower' });
reads('make it really fast', { speed: 'fast' });
reads('make it super fast', { speed: 'fast' });
reads('medium speed, five lives', { speed: 'medium', lives: 5 });
reads('keep my hero upside down', { upsideDown: true });
reads('stop my hero being upside down', { upsideDown: false });
reads('every 8 catches you go up a level', { levelEvery: 8 });
reads('i want levels', { wantsLevels: true });
reads('each star is worth 50', { points: 50, item: 'star' });

/* Mission 6: a name, and anything else */
const open = { title: true };
reads('Call it Mega Dragon Dash', { title: 'Mega Dragon Dash' }, open);
reads('Call it Ghost Buster 3000 and make it night with fireworks', { title: 'Ghost Buster 3000', time: 'night', party: 'fireworks' }, open);
reads('my game is called "Cookie Chaos". add lots of slimes', { title: 'Cookie Chaos', baddie: 'slime', baddieAmount: 'lots' }, open);
reads('The name is Star Storm, use gems', { title: 'Star Storm', item: 'gem' }, open);
reads('make my hero giant and red', { size: 'giant', colour: 'red' }, open);
reads('baloons when i win', { party: 'balloons' }, open);
reads("I want to call it 'Dragon's Den'", { title: "Dragon's Den" }, open);
reads('get rid of the ghosts and make it faster', { baddie: 'none', speedChange: 'faster' }, open);
reads('call it Blue Moon', { title: 'Blue Moon' }, open);
reads('give my hero super speed and a green cape', { power: 'speed', cape: 'green' }, open);

/* The way children really write */
reads('DRAGON GREEN BIG RED CAPE FORCE FIELD', { hero: 'dragon', colour: 'green', size: 'giant', cape: 'red', power: 'shield' }, hero);
reads('a pink unicorn that has a rainbow cape and is really big', { hero: 'unicorn', colour: 'pink', cape: 'rainbow', size: 'giant' }, hero);
reads('a girl superhero with pink cape', { cape: 'pink' }, hero);
reads('a dragon with a red cape and green scales', { hero: 'dragon', colour: 'green', cape: 'red' }, hero);
reads('a cat with green eyes and a giant sword', { hero: 'cat' }, hero);
reads('a dark blue dragon with a light green cape', { hero: 'dragon', colour: 'blue', cape: 'green' }, hero);
reads('biiiig greeeen frog', { hero: 'frog', colour: 'green', size: 'giant' }, hero);
reads('bunny with a forcefeild', { hero: 'bunny', power: 'shield' }, hero);
reads('no i meant a red dragon not a blue one', { hero: 'dragon', colour: 'red' }, hero);
reads('half cat half dragon', { hero: 'cat', twoOf: ['hero'] }, hero);
reads('he is too big', { size: 'smaller' }, hero);
reads('too many', { amount: 'fewer' }, item);
reads('just one pizza', { item: 'pizza', amount: 'few' }, item);
reads('a bunch of chocolate cookies', { item: 'cookie', amount: 'lots' }, item);
reads('swap the stars for gems', { item: 'gem' }, item);
reads('stars and hearts', { item: 'star', twoOf: ['item'] }, item);
reads('new york at midnight', { place: 'city', time: 'night' }, { place: true });
reads('the moon', { place: 'space' }, { place: true });
reads('ghosts and if one hits me i loose 2 lives', { baddie: 'ghost', hitRule: 'life' }, baddie);
reads('spiky slimes. if they get me i lose', { baddie: 'slime', hitRule: 'life' }, baddie);
reads('too many ghosts', { baddie: 'ghost', baddieAmount: 'fewer' }, baddie);
reads('i get stunned for 3 seconds', { hitRule: 'dizzy' }, baddie);
reads('medium speed the right way up 3 lifes 10 each level up every 5', { speed: 'medium', upsideDown: false, lives: 3, points: 10, levelEvery: 5 });
reads('my hero is upside-down', { upsideDown: false });
reads('dont make it so fast', { speedChange: 'slower' });
reads('its not fast enough', { speedChange: 'faster' });
reads('unlimited lives and no levels', { lives: 9, levelEvery: 0 });
reads('call it Fire and Ice and make it a little bit faster', { title: 'Fire and Ice', speedChange: 'faster' }, open);
reads('name: Turbo Frog. win: balloons', { title: 'Turbo Frog', party: 'balloons' }, open);
reads('when i win show a big explosion', { party: 'fireworks' }, open);
reads('make my hero dark blue and super fast', { colour: 'blue', power: 'speed' }, open);
reads('set it in london', { place: 'city' }, open);

test('only the first 300 characters are read', () => {
  assert.deepEqual(readPrompt(`${'la '.repeat(120)} dragon`, hero), {});
});
