let video;
let classifier;
let label = "";   // what the model sees

// my model link
let imageModelURL = "https://teachablemachine.withgoogle.com/models/ZSu1JFlXG/";

// emojis for each hand
let emojis = {
  rock: "✊",
  paper: "🖐️",
  scissors: "✌️",
  none: "❓",
};

// game variables
let state = "start";   // start, countdown, or result
let count = 3;
let lastTime = 0;
let myHand = "";
let computerHand = "";
let result = "";
let button;

async function setup() {
  createCanvas(640, 480);

  // webcam
  video = createCapture(VIDEO, { flipped: true });
  video.size(320, 240);
  video.hide();

  // play button under the canvas
  button = createButton("Play");
  button.attribute("disabled", "");
  button.mousePressed(startGame);
  button.position(width / 2 - 60, height + 20);
  button.size(120, 44);
  button.style("font-size", "18px");
  button.style("border-radius", "22px");
  button.style("border", "1px solid #ccc");
  button.style("background", "white");

  // load model
  classifier = await ml5.imageClassifier(imageModelURL + "model.json", {
    flipped: true,
  });

  // start classifying
  classifier.classifyStart(video, gotResult);

  // model is loaded so I can press the button now
  button.removeAttribute("disabled");
}

// save the best label every time
function gotResult(results) {
  label = results[0].label;
}

// when I press the button
function startGame() {
  if (state == "countdown") {
    return;
  }
  state = "countdown";
  count = 3;
  lastTime = millis();
}

// check who wins
function judge() {
  myHand = label;

  // no hand
  if (myHand == "none" || myHand == "") {
    computerHand = "";
    result = "I can't see your hand!";
    return;
  }

  // computer picks a random hand
  let hands = ["rock", "paper", "scissors"];
  computerHand = random(hands);

  if (myHand == computerHand) {
    result = "Tie!";
  } else if (myHand == "rock" && computerHand == "scissors") {
    result = "You won! 🎉";
  } else if (myHand == "paper" && computerHand == "rock") {
    result = "You won! 🎉";
  } else if (myHand == "scissors" && computerHand == "paper") {
    result = "You won! 🎉";
  } else {
    result = "You lost...😭";
  }
}

function draw() {
  image(video, 0, 0, width, height);
  textAlign(CENTER, CENTER);
  fill(255);

  if (state == "start") {
    textSize(32);
    text("Press Play to start", width / 2, 40);
    textSize(100);
    text(emojis[label] || "", width / 2, height / 2);
  }

  if (state == "countdown") {
    // go down by 1 every second
    if (millis() - lastTime > 1000) {
      count = count - 1;
      lastTime = millis();
    }

    if (count > 0) {
      textSize(200);
      text(count, width / 2, height / 2);
      textSize(32);
      text("Get your hand ready!", width / 2, height - 40);
    } else {
      judge();
      state = "result";
      button.html("Play Again");
    }
  }

  if (state == "result") {
    // dark layer so the text is easy to see
    fill(0, 150);
    rect(0, 0, width, height);
    fill(255);

    textSize(28);
    text("You", width * 0.25, 60);
    text("Computer", width * 0.75, 60);

    textSize(120);
    text(emojis[myHand] || "❓", width * 0.25, height / 2 - 20);
    text(emojis[computerHand] || "❓", width * 0.75, height / 2 - 20);

    textSize(40);
    text("VS", width / 2, height / 2 - 20);

    textSize(48);
    text(result, width / 2, height - 60);
  }
}