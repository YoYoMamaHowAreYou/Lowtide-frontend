// ==========================
// Low Tide Client JS
// ==========================

// --- BAD WORD LIST ---
const bannedWords = [
  "a","arse","arsehead","arsehole","ass","asshole",
  "bastard","bitch","bloody","bollocks","brotherfucker","bugger","bullshit",
  "child-fucker","cock","cocksucker","crap","cunt",
  "dammit","damn","damned","dick","dick-head","dickhead","dumb-ass","dumbass","dyke",
  "fag","faggot","father-fucker","fatherfucker","fuck","fucked","fucker","fucking",
  "goddammit","goddamn","Goddamn","goddamned","goddamnit","godsdamn",
  "hell","horseshit",
  "jackarse","jack-ass","jackass",
  "kike",
  "mother-fucker","motherfucker",
  "nigga","nigra",
  "pigfucker","piss","prick","pussy",
  "shit","shite","sisterfuck","sisterfucker","slut","spastic",
  "tranny","twat",
  "wanker"
];

// --- LEET SPEAK MAP ---
const leetMap = { '4':'a', '@':'a', '3':'e', '1':'i', '!':'i', '0':'o', '$':'s', '+':'t' };

// --- NORMALIZE ---
function normalize(msg) {
  return msg.replace(/./g, c => leetMap[c.toLowerCase()] || c.toLowerCase());
}

// --- CENSOR ---
function censorMessage(msg) {
  let norm = normalize(msg);
  bannedWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    norm = norm.replace(regex, "***");
  });
  return norm;
}

// --- DOM ELEMENTS ---
const loginScreen = document.getElementById("loginScreen");
const chatScreen = document.getElementById("chatScreen");
const usernameInput = document.getElementById("usernameInput");
const loginBtn = document.getElementById("loginBtn");
const messagesEl = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const userListEl = document.getElementById("userList");
const pollsEl = document.getElementById("polls");
const bottlesEl = document.getElementById("bottles");
const statusEl = document.getElementById("status");

let socket;
let username;

// --- LOGIN ---
loginBtn.addEventListener("click", () => {
  username = usernameInput.value.trim();
  if (!username) return;
  loginScreen.classList.add("hidden");
  chatScreen.classList.remove("hidden");
  connectSocket();
});

// --- SOCKET CONNECTION ---
function connectSocket() {
  socket = new WebSocket(`wss://low-tide.lowtide.workers.dev/ws?user=${username}`);
  socket.addEventListener("open", () => { statusEl.textContent = "online"; });
  socket.addEventListener("close", () => { statusEl.textContent = "offline"; });
  socket.addEventListener("message", e => {
    const data = JSON.parse(e.data);
    if (data.type === "message") appendMessage(data.user, data.text);
    if (data.type === "users") renderUsers(data.users);
    if (data.type === "polls") renderPolls(data.polls);
    if (data.type === "bottles") renderBottles(data.bottles);
  });
}

// --- SEND MESSAGE ---
messageForm.addEventListener("submit", e => {
  e.preventDefault();
  let text = messageInput.value.trim();
  if (!text || socket.readyState !== WebSocket.OPEN) return;

  text = censorMessage(text); // CENSOR BEFORE SENDING
  socket.send(JSON.stringify({ type: "message", text }));
  messageInput.value = "";
});

// --- APPEND MESSAGE ---
function appendMessage(user, text) {
  const div = document.createElement("div");
  div.className = "message";
  div.innerHTML = `<span class="user">${user}</span> ${text}`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// --- USERS ---
function renderUsers(users) {
  userListEl.innerHTML = "";
  users.forEach(u => {
    const li = document.createElement("li");
    li.textContent = u;
    userListEl.appendChild(li);
  });
}

// --- POLLS ---
function renderPolls(polls) {
  pollsEl.innerHTML = "";
  polls.forEach(poll => {
    const div = document.createElement("div");
    div.className = "poll";
    div.innerHTML = `<strong>${poll.question}</strong>`;
    poll.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.textContent = `${opt.text} (${opt.votes})`;
      btn.className = "pollOption";
      btn.addEventListener("click", () => votePoll(poll.id, opt.id));
      div.appendChild(btn);
    });
    pollsEl.appendChild(div);
  });
}

function votePoll(pollId, optionId) {
  socket.send(JSON.stringify({ type: "vote", pollId, optionId }));
}

// --- BOTTLES ---
function renderBottles(bottles) {
  bottlesEl.innerHTML = "";
  bottles.forEach(b => {
    const div = document.createElement("div");
    div.className = "bottle";
    div.textContent = b.text;
    bottlesEl.appendChild(div);
  });
}
