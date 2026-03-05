/***********************
 * Scripted Option Chat
 * - Bot message -> user clicks option -> bot responds -> next turn
 * - No free-typing, no recording required
 ************************/

// ====== EDIT THESE FOR EACH TREATMENT ======
const CONDITION_LABEL = "You are currently talking to an AI chatbot designed to talk with you about your previous survey responses. You can stop at any time.";


// Conversation as turns (state machine)
// Each turn has:
// - bot: what partner says
// - options: buttons participant can click
//   Each option -> botReply (your empathy-manipulated response) -> nextTurn
const TURNS = [
  {
    id: "greeting",
    bot: "Hi, how are you today?",
    options: [
      { text: "Good.", botReply: "Okay.", next: "askConsent" },
      { text: "Not too bad.", botReply: "Okay.", next: "askConsent" },
      { text: "Bad.", botReply: "Okay.", next: "askConsent" },
      { text: "Could be better.", botReply: "Okay.", next: "askConsent" },
      { text: "I’m good, you?", botReply: "I'm good.", next: "askConsent" },
    ],
  },

  {
    id: "askConsent",
    bot: "Before we continue with the experiment I was hoping to engage in a brief fictional argument, is that okay?",
    options: [
      { text: "Of course!", botReply: "Alright.", next: "context" },
      { text: "Yes", botReply: "Alright.", next: "context" },
      { text: "Absolutely not.", botReply: "Okay.", next: "areyousure" },
      { text: "No", botReply: "Okay.", next: "areyousure" }
    ],
  },

  {
    id: "areyousure",
    bot: "Sorry to bother you with it. Are you sure you want to be taken straight to the post-survey?",
    options: [
      { text: "Yes", next: "end" },
      { text: "No", next: "context" }
    ],
  
  },

  {
    id: "context",
    bot: [
      "Awesome. Here’s some context then:",
      "So, over the past month, you’ve been less responsive and haven’t made much effort to initiate plans with one of your closest friends. They’ve noticed the shift and asked to talk because they feel hurt and are questioning whether the friendship still matters to you."
    ],
    options: [
      { text: "Okay.", botReply: "Thanks, I just want to talk it through.", next: "q1" },
      { text: "I’m not comfortable with this scenario.", botReply: "That’s totally okay!", next: "end" },
    ],
  },

  // ====== Core conflict Q1 ======
  {
    id: "q1",
    bot: "I think we need to talk. You’ve been distant, and it honestly feels like you don’t care anymore. What’s going on?",
    options: [
      { text: "I’ve been overwhelmed and withdrawing.", botReply: "Yeah. I have also been overwhelmed.", next: "q2" },
      { text: "I didn’t realize you felt that way.", botReply: "It’s fine. I simply wish you cared more.", next: "q2" },
      { text: "I’ve needed space but didn’t say it clearly.", botReply: "Okay. I kind of figured something like that.", next: "q2" },
      { text: "I’m sorry, I haven’t been showing up.", botReply: "It’s fine. I noticed that’s why I’m saying something.", next: "q2" },
      { text: "I don’t think things are that different.", botReply: "Okay. They are though and I’m upset.", next: "q2" },
    ],
  },

  // ====== Core conflict Q2 ======
  {
    id: "q2",
    bot: "I just feel as if I am the only one putting any effort into this relationship.",
    options: [
      { text: "You are important to me,  I’ve just been struggling.", botReply: "Noted.", next: "q3" },
      { text: "I didn’t know it felt that serious.", botReply: "Understood.", next: "q3" },
      { text: "I feel a little pressured hearing this.", botReply: "I see.", next: "q3" },
      { text: "I’ve been avoiding things.", botReply: "Right, well that’s why I am asking you about it.", next: "q3" },
      { text: "I just don’t know how to fix it.", botReply: "Okay, I don’t either.", next: "q3" },
    ],
  },

  // ====== Core conflict Q3 ======
  {
    id: "q3",
    bot: "So what do you think we should do about this?",
    options: [
      { text: "We can set a regular time to check in.", botReply: "Okay I guess that makes sense.", next: "q4" },
      { text: "I can try to be more honest when I’m overwhelmed.", botReply: "I guess you could be.", next: "q4" },
      { text: "We can plan something intentional this week.", botReply: "Sure I guess that would be alright.", next: "q4" },
      { text: "I can clarify expectations about space.", botReply: "If you say so.", next: "q4" },
      { text: "I need more time before committing to anything.", botReply: "Okay.", next: "q4" },
    ],
  },

  // ====== Closing question ======
  {
    id: "q4",
    bot: "I don’t expect everything to change overnight, but we’ll see if that happens.",
    options: [
      { text: "I’m willing to put in the effort to strengthen this friendship.", botReply: "Okay, whatever you say.", next: "closing" },
      { text: "I feel relieved that we have a plan.", botReply: "Yeah.", next: "closing" },
      { text: "I’m still unsure, but I want to try.", botReply: "Okay just don’t take too long to figure it out.", next: "closing" },
      { text: "I feel pressured, but I’ll try.", botReply: "I mean imagine how I have felt.", next: "closing" },
      { text: "I don’t know if I can meet these expectations.", botReply: "Clearly you don’t value this relationship anymore.", next: "closing" },
    ],
  },

  {
    id: "closing",
    bot: "We’ll see what happens I guess.",
    options: [
      { text: "Continue", botReply: "Thanks for having that chat with me. The last part of this experiment is just a quick post survey.", next: "end" },
    ],
  },

   {
  id: "end",
  bot: "Please click the Next button at the bottom right of the screen to continue.",
  options: [],
  onEnter: function(){
      window.parent.postMessage("CHAT_END","*");
  }
},
];


/***********************
 * Realistic Typing System (No Double Texting)
 ************************/

const BOT_MIN_DELAY = 400;
const WORD_DELAY = 50;
const RANDOM_EXTRA = 300;

function calculateTypingTime(text) {
  if (!text) return 1000;
  const words = text.split(" ").length;
  return BOT_MIN_DELAY + words * WORD_DELAY + Math.random() * RANDOM_EXTRA;
}

const chatBox = document.getElementById("chatBox");
const optionsBox = document.getElementById("options");
const meta = document.getElementById("meta");

meta.textContent = CONDITION_LABEL;

function append(role, text) {
  const row = document.createElement("div");
  row.className = `msg ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function setOptions(options) {
  optionsBox.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "optBtn";
    btn.textContent = opt.text;
    btn.onclick = () => chooseOption(opt);
    optionsBox.appendChild(btn);
  });
}

function disableOptions() {
  const buttons = optionsBox.querySelectorAll("button");
  buttons.forEach(b => b.disabled = true);
}

function findTurn(id) {
  return TURNS.find(t => t.id === id);
}


function sendBotMessage(text, callback) {
  const delay = calculateTypingTime(text);

  setTimeout(() => {
    append("bot", text);

    if (callback) {
      setTimeout(callback, 1000 + Math.random() * 1000);
    }

  }, delay);
}

function sendMultipleBotMessages(messages, finalCallback) {
  let index = 0;

  function sendNext() {
    if (index >= messages.length) {
      if (finalCallback) finalCallback();
      return;
    }

    sendBotMessage(messages[index], () => {
      index++;
      sendNext();
    });
  }

  sendNext();
}

let currentTurnId = "greeting";

function renderTurn(turnId) {
  const turn = findTurn(turnId);
  currentTurnId = turnId;

  if (turn.onEnter) {
    turn.onEnter();
  }

  if (Array.isArray(turn.bot)) {
    sendMultipleBotMessages(turn.bot, () => {
      setOptions(turn.options);
    });
  } else {
    sendBotMessage(turn.bot, () => {
      setOptions(turn.options);
    });
  }
}

function chooseOption(opt) {
  disableOptions();
  append("user", opt.text);

  if (opt.botReply) {
    sendBotMessage(opt.botReply, () => {
      if (opt.next) {
        renderTurn(opt.next);
      }
    });
  } else if (opt.next) {
    renderTurn(opt.next);
  }
}

// Start
renderTurn(currentTurnId);