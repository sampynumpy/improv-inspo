const notes = ["A","A#","B","C","C#","D","D#","E","F","F#","G","G#"];

let currentProgression = null;
let selectedProgressionIndex = null;
let savedProgressions =
  JSON.parse(localStorage.getItem("progressions")) || [];

/* ---------- METRONOME ---------- */

let tempo = 100;
let metroInterval = null;
let audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function updateTempo(val) {
  tempo = Number(val);
  document.getElementById("tempoValue").innerText = tempo;
  if (metroInterval) toggleMetronome(true);
}

function toggleMetronome(restart = false) {
  if (metroInterval && !restart) {
    clearInterval(metroInterval);
    metroInterval = null;
    return;
  }

  clearInterval(metroInterval);
  const interval = (60 / tempo) * 1000;

  metroInterval = setInterval(playClick, interval);
}

function playClick() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.frequency.value = 1000;
  gain.gain.value = 0.1;

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

/* ---------- GENERATION ---------- */

function generateChords() {
  const root = notes[Math.floor(Math.random() * notes.length)];
  const index = notes.indexOf(root);

  const scaleChords = [
    root + " major",
    notes[(index + 2) % 12] + " minor",
    notes[(index + 4) % 12] + " minor",
    notes[(index + 5) % 12] + " major",
    notes[(index + 7) % 12] + " major",
    notes[(index + 9) % 12] + " minor",
    notes[(index + 11) % 12] + " dim",
  ];

  const progression = [];
  while (progression.length < 4) {
    const c = scaleChords[Math.floor(Math.random() * scaleChords.length)];
    if (!progression.includes(c)) progression.push(c);
  }

  currentProgression = {
    name: "Untitled Progression",
    key: `${root} major / ${notes[(index - 3 + 12) % 12]} minor`,
    chords: progression,
  };

  selectedProgressionIndex = null;
  renderCurrent();
}

function buildChord() {
  if (!currentProgression) return alert("Generate chords first.");

  const root = currentProgression.chords[0].split(" ")[0];
  const idx = notes.indexOf(root);

  document.getElementById("output").innerText =
`Build chords in ${root}

Major: ${root}, ${notes[(idx + 4) % 12]}, ${notes[(idx + 7) % 12]}
Minor: ${root}, ${notes[(idx + 3) % 12]}, ${notes[(idx + 7) % 12]}`;
}

/* ---------- SAVE / DELETE ---------- */

function saveProgression() {
  if (!currentProgression) return alert("Nothing to save.");

  const name = prompt("Name this progression:", currentProgression.name);
  if (!name) return;

  savedProgressions.push({ ...currentProgression, name });
  localStorage.setItem("progressions", JSON.stringify(savedProgressions));
  renderSaved();
}

function renderSaved() {
  const list = document.getElementById("savedList");
  list.innerHTML = "";

  savedProgressions.forEach((p, i) => {
    const li = document.createElement("li");
    if (i === selectedProgressionIndex) li.classList.add("active");

    const label = document.createElement("span");
    label.innerText = p.name;

    label.onclick = () => {
      selectedProgressionIndex = i;
      currentProgression = null;
      renderSaved();
      renderSavedDetails(p);
    };

    label.ondblclick = () => {
      const newName = prompt("Edit name:", p.name);
      if (newName) {
        p.name = newName;
        localStorage.setItem("progressions", JSON.stringify(savedProgressions));
        renderSaved();
      }
    };

    const del = document.createElement("button");
    del.innerText = "🗑";
    del.onclick = e => {
      e.stopPropagation();
      savedProgressions.splice(i, 1);
      localStorage.setItem("progressions", JSON.stringify(savedProgressions));
      selectedProgressionIndex = null;
      document.getElementById("output").innerText = "";
      renderSaved();
    };

    li.append(label, del);
    list.appendChild(li);
  });
}

/* ---------- RENDER ---------- */

function renderCurrent() {
  document.getElementById("output").innerText =
`Key: ${currentProgression.key}

Chords:
${currentProgression.chords.join(", ")}`;
}

function renderSavedDetails(p) {
  document.getElementById("output").innerText =
`Saved: ${p.name}

Key:
${p.key}

Chords:
${p.chords.join(", ")}`;
}

/* ---------- MIDI EXPORT ---------- */

function noteWithOctave(note, octave = 4) {
  return note + octave;
}

function exportMidi() {
  let source =
    selectedProgressionIndex !== null
      ? savedProgressions[selectedProgressionIndex]
      : currentProgression;

  if (!source) return alert("Nothing to export.");

  const track = new MidiWriter.Track();
  track.setTempo(tempo);

  source.chords.forEach(chord => {
    const root = chord.split(" ")[0];
    const isMinor = chord.includes("minor");
    const idx = notes.indexOf(root);

    const pitches = isMinor
      ? [
          noteWithOctave(notes[idx], 4),
          noteWithOctave(notes[(idx + 3) % 12], 4),
          noteWithOctave(notes[(idx + 7) % 12], 4),
        ]
      : [
          noteWithOctave(notes[idx], 4),
          noteWithOctave(notes[(idx + 4) % 12], 4),
          noteWithOctave(notes[(idx + 7) % 12], 4),
        ];

    track.addEvent(new MidiWriter.NoteEvent({
      pitch: pitches,
      duration: "2",
      velocity: 80
    }));
  });

  const writer = new MidiWriter.Writer(track);
  const blob = new Blob([writer.buildFile()], { type: "audio/midi" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${source.name.replace(/\s+/g, "_")}.mid`;
  a.click();
}
