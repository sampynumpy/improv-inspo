const notes = ["A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#"];
let randomNote = "";
let index = 0;

function getRandomNote() {
  randomNote = notes[Math.floor(Math.random() * notes.length)];
  index = notes.indexOf(randomNote);
}

function generateChords() {
  getRandomNote();

  const chords = [
    randomNote + " major",
    notes[(index + 2) % notes.length] + " minor",
    notes[(index + 4) % notes.length] + " minor",
    notes[(index + 5) % notes.length] + " major",
    notes[(index + 7) % notes.length] + " major",
    notes[(index + 9) % notes.length] + " minor",
    notes[(index + 11) % notes.length] + " dim",
  ];

  const randomChords = [];
  while (randomChords.length < 4) {
    const chord = chords[Math.floor(Math.random() * chords.length)];
    if (!randomChords.includes(chord)) randomChords.push(chord);
  }

  const majorRelMinor = notes[(index - 3 + notes.length) % notes.length];

  document.getElementById("output").innerText =
    `🎵 Key: ${randomNote} major / ${majorRelMinor} minor\n\n` +
    `Chords: ${randomChords.join(", ")}\n\n` +
    `Each: 2 bars strum, 2 bars improv on root note 🎸`;
}

function buildChord() {
  if (!randomNote) {
    alert("Please generate a key first!");
    return;
  }

  const majorChordNotes = [
    randomNote,
    notes[(index + 4) % notes.length],
    notes[(index + 7) % notes.length],
  ];

  const minorChordNotes = [
    randomNote,
    notes[(index + 3) % notes.length],
    notes[(index + 7) % notes.length],
  ];

  document.getElementById("output").innerText =
    `🎼 Build chords for ${randomNote} key:\n\n` +
    `Major chord notes: ${majorChordNotes.join(", ")}\n` +
    `Minor chord notes: ${minorChordNotes.join(", ")}`;
}
