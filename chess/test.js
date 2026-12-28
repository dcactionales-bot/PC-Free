// Run with: node chess/test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const html = read('index.html');
const src = html.slice(html.indexOf('const START_FEN'), html.indexOf('//  BOT DATA'));
const E = new Function(read('puzzles.js') + src + ';return {parseFEN,toFEN,legalMoves,findMove,applyMove,inCheckmate,inCheck,UNITS,START_FEN};')();

// Move generator against published perft counts.
const perft = (s, d) => d === 0 ? 1 : E.legalMoves(s).reduce((n, m) => n + perft(E.applyMove(s, m), d - 1), 0);
for (const [fen, depth, want] of [
  [E.START_FEN, 3, 8902],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9467],
]) assert.strictEqual(perft(E.parseFEN(fen), depth), want, fen);

let count = 0;
for (const u of E.UNITS) for (const l of u.lessons) l.puzzles.forEach((pz, i) => {
  const id = `${u.id}/${l.id}/${i}`;
  let s = E.parseFEN(pz.fen);
  assert.strictEqual(E.toFEN(s), pz.fen, id);
  pz.moves.forEach((uci, n) => {
    if (pz.notes) assert.strictEqual(!!pz.notes[n], s.turn === pz.color, `${id}: note on ply ${n}`);
    const m = E.findMove(s, uci);
    assert(m, `${id}: illegal move ${uci}`);
    s = E.applyMove(s, m);
  });
  assert.notStrictEqual(s.turn, pz.color, `${id}: must end on the learner's move`);
  if (u.id.startsWith('mate')) assert(E.inCheckmate(s), `${id}: does not end in mate`);
  count++;
});
console.log(`ok: perft and ${count} puzzles`);
