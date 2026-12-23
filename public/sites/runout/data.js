// Sample archive. Titles and people are made up; each record plays its own generated tune.
export const RECORDS = [
  { id: 'evening', title: 'Evening session, room two', by: 'The Marlow Quartet', date: '1962', format: 'Record', mood: 'Late night', color: '#741a13', tune: { key: 0, bpm: 84, set: 0, lead: 0, drums: 1 } },
  { id: 'pier', title: 'North pier', by: 'Ada Lindqvist Trio', date: '1958', format: 'Tape', mood: 'Calm', color: '#1f4650', tune: { key: 2, bpm: 68, set: 1, lead: 1, drums: 0 } },
  { id: 'brass', title: 'Brass and rain', by: 'Harbour Street Six', date: '1949', format: 'Lacquer disc', mood: 'Bright', color: '#b8741d', tune: { key: 5, bpm: 118, set: 2, lead: 0, drums: 1 } },
  { id: 'river', title: 'Slow river', by: 'Tomas Reyl', date: '1971', format: 'Tape', mood: 'Calm', color: '#4a5230', tune: { key: -3, bpm: 60, set: 2, lead: 2, drums: 0 } },
  { id: 'broadcast', title: 'Late broadcast', by: 'Station house band', date: '1955', format: 'Record', mood: 'Late night', color: '#1d1a1c', tune: { key: 3, bpm: 76, set: 1, lead: 0, drums: 1 } },
  { id: 'take', title: 'Second take', by: 'Junie Vale and friends', date: '1966', format: 'Cassette', mood: 'Bright', color: '#a2432a', tune: { key: 7, bpm: 128, set: 0, lead: 2, drums: 1 } },
  { id: 'tide', title: 'Low tide', by: 'The Marlow Quartet', date: '1964', format: 'Film sound', mood: 'Calm', color: '#2c3c5c', tune: { key: -2, bpm: 72, set: 0, lead: 1, drums: 1 } },
];
export const FORMATS = [
  ['Records', 'Scratches, worn grooves and broken discs. We can often read a cracked record without playing it.'],
  ['Reel tape', 'Old glue soaks up damp and turns sticky, so the tape sheds as it plays. We dry it gently first.'],
  ['Lacquer discs', 'The coating shrinks and flakes away from its metal base. These are usually the most urgent.'],
  ['Cassettes', 'Thin tape stretches, and loud passages print through onto the next layer.'],
  ['Film sound', 'Acetate film shrinks and starts to smell of vinegar. Cold storage buys it time.'],
  ['Wax cylinders', 'Mould eats the wax, and one drop ends it. We copy them without any pressure.'],
];
