// MODIFICA QUI: metti il nome di ogni partecipante e assegnagli un codice
// diverso. Puoi aggiungere o togliere righe; nomi e codici devono essere unici.
const participants = [
  { name: "Francy", inviteCode: "482915" },
  { name: "Jack", inviteCode: "730461" },
  { name: "Piva", inviteCode: "195834" },
  { name: "Tommi", inviteCode: "864209" },
  { name: "Marti", inviteCode: "317592" },
  { name: "Nico", inviteCode: "609148" },
  { name: "Olly", inviteCode: "943726" },
  { name: "Carlo", inviteCode: "258073" },
  { name: "Zordi", inviteCode: "571380" },
  { name: "Kekko", inviteCode: "806947" },
];

// Puoi scegliere qualsiasi testo. Tienilo uguale per tutti dopo aver condiviso il link.
const DRAW_SEED = "secret-santa-2026";

const participantSelect = document.querySelector("#participant");
const loginForm = document.querySelector("#login-form");
const inviteCodeInput = document.querySelector("#invite-code");
const loginMessage = document.querySelector("#message");
const resultBox = document.querySelector("#result");
const recipientText = document.querySelector("#recipient");

function addNamesToMenu() {
  const names = participants.map((person) => person.name.trim());
  const codes = participants.map((person) => person.inviteCode);

  if (names.some((name) => !name) || new Set(names).size !== names.length) {
    alert("Controlla la lista: ogni partecipante deve avere un nome diverso e non vuoto.");
    return false;
  }
  if (new Set(codes).size !== codes.length) {
    alert("Ogni partecipante deve avere un codice diverso.");
    return false;
  }

  for (const person of participants) {
    const option = document.createElement("option");
    option.value = person.name;
    option.textContent = person.name;
    participantSelect.append(option);
  }
  return true;
}

// Generatore pseudo-casuale ripetibile: stessi nomi, stesso ordine e seed
// producono sempre lo stesso sorteggio.
function makeRandomGenerator(seedText) {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  return function random() {
    seed += 0x6D2B79F5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function makeDraw(names, seedText) {
  if (names.length < 2) {
    throw new Error("Servono almeno due partecipanti per fare il sorteggio.");
  }

  // Sattolo crea un ciclo: nessuno pesca sé stesso o viene assegnato due volte.
  const random = makeRandomGenerator(seedText);
  const recipients = [...names];
  for (let i = recipients.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * i);
    [recipients[i], recipients[j]] = [recipients[j], recipients[i]];
  }
  return Object.fromEntries(names.map((name, index) => [name, recipients[index]]));
}

let draw;
try {
  if (addNamesToMenu()) {
    draw = makeDraw(participants.map((person) => person.name), DRAW_SEED);
  }
} catch (error) {
  alert(error.message);
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  resultBox.style.display = "none";

  const name = participantSelect.value;
  const person = participants.find((entry) => entry.name === name);
  if (!person || inviteCodeInput.value.trim() !== person.inviteCode) {
    loginMessage.textContent = "Nome o codice non corretti. Controlla e riprova.";
    return;
  }
  if (!draw || !draw[name]) {
    loginMessage.textContent = "Il sorteggio non è pronto: controlla la lista dei partecipanti.";
    return;
  }

  loginMessage.textContent = "";
  recipientText.textContent = draw[name];
  resultBox.style.display = "block";
});
