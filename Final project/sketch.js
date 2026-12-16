// Layers of Memory, Time Catcher: final project
// This is my Week 5 clock. I added my Week 13 hand model and the camera.
// Overall idea: Paper (open hand) = layers scatter, rock (fist) = layers gather.

// Basic variables for Hanji layers and light particles
let layerCount = 0;
let lastHour = -1;

// Basic arrays to store coordinates, target sizes, and current sizes
let shapeX = [];
let shapeY = [];
let shapeTargetW = [];
let shapeTargetH = [];
let shapeCurrentW = [];
let shapeCurrentH = [];

// Variables for 1second light particle effect
let sparkleX = 0;
let sparkleY = 0;
let sparkleAlpha = 0;
let lastSecond = -1;

// Teachable machine camera and model bringing what i have for Week 13
let video;
let classifier;
let label = "none";
let confidence = 0; 
let imageModelURL = "https://teachablemachine.withgoogle.com/models/zq5QVs3oX/"; //I'm using a different model/link though to focus more on two hand gestures (only rock, paper, and just a normal state). 

// how far the layers moved: spread = flying out, gather = coming to the center (0 to 1)
let spread = 0;
let gather = 0;


async function setup() {
  createCanvas(600, 600);

  noStroke();
  rectMode(CENTER);

  let currentH = hour();
  layerCount = currentH;

  // make a layer for every hour that has already passed today
  for (let i = 1; i <= currentH; i++) {
    shapeX[i] = width / 2 + random(-150, 150);
    shapeY[i] = height / 2 + random(-100, 100);
    shapeTargetW[i] = random(200, 350);
    shapeTargetH[i] = random(120, 250);
    
    // Start with already full size for past hours
    shapeCurrentW[i] = shapeTargetW[i];
    shapeCurrentH[i] = shapeTargetH[i];
  }

  // Teachable machine webcam
  video = createCapture(VIDEO, { flipped: true });
  video.size(320, 240);
  video.hide();

  // load my model and start reading the camera
  classifier = await ml5.imageClassifier(imageModelURL + "model.json", {
    flipped: true,
  });
  classifier.classifyStart(video, gotResult);
}

// the model calls this every time it has a new answer
function gotResult(results) {
  label = results[0].label; // what the model thinks it sees (Rock, Paper...)
  confidence = results[0].confidence; //what's the confidence level? 
}

function draw() {
  let h = hour();
  let m = minute();
  let s = second(); 

  // decide the gesture (ignore the model if it is not sure)
  let gesture = "none";
  if (confidence > 0.8) {
    gesture = label;
  }

  // open hand = scatter, fist = gather, otherwise stay normal
  let spreadTarget = 0;
  let gatherTarget = 0;
  if (gesture == "Paper") {
    spreadTarget = 1;
  }
  if (gesture == "Rock") {
    gatherTarget = 1;
  }

  // move a little toward the target each frame, so it looks smooth
  // (it also hides small flickers from the model)
  spread = lerp(spread, spreadTarget, 0.08); //I tried it by eye and 0.08 felt smooth but not too slow
  gather = lerp(gather, gatherTarget, 0.08);

  // 1. Time-based background color transitions
  let bgMorning = color(240, 244, 248);   // Morning: Pastel blue-white (6 AM - 12 PM)
  let bgAfternoon = color(245, 241, 232); // Afternoon: Warm cream sand (12pm - 6 PM)
  let bgNight = color(20, 25, 38);        // Night: Deep blue charcoal (6pm after)

  //Calculate the current time
  let currentBg;
  if (h < 12) {
    currentBg = bgMorning;
  } else if (h < 18) {
    let amt = map(h, 12, 17, 0, 1);
    currentBg = lerpColor(bgMorning, bgAfternoon, amt);
  } else {
    currentBg = bgNight;
  }

  // keep the camera video updating 
  // background() covers it right after, so nobody sees it
  // This line took me a long time to find. A hidden video stops updating,
// so the model could not see my hand. Drawing it tiny keeps it alive.
//I've used LLM at then end of the day to help me find this line because I was stuck for a while.
  image(video, 0, 0, 10, 10);

  // background color by time of day
  background(currentBg);

  // Add a new layer on the hour
  if (h !== lastHour && lastHour !== -1) {
    if (h === 0) {
      layerCount = 0; 
    } else {
      layerCount = layerCount + 1;
      
      // Store random positions and target sizes directly in arrays- I used LLM to help me write this part. I was having trouble with the arrays and the random numbers.
      shapeX[layerCount] = width / 2 + random(-150, 150);
      shapeY[layerCount] = height / 2 + random(-100, 100);
      shapeTargetW[layerCount] = random(200, 350);
      shapeTargetH[layerCount] = random(120, 250);
      
      // Growth animation starts from size 0
      shapeCurrentW[layerCount] = 0;
      shapeCurrentH[layerCount] = 0;
    }
  }
  lastHour = h;

// 2. Draw each Hanji layer. Its color depends on which hour it belongs to
  for (let i = 1; i <= layerCount; i++) {
    // Smooth growth animation using lerp()
    shapeCurrentW[i] = lerp(shapeCurrentW[i], shapeTargetW[i], 0.05);
    shapeCurrentH[i] = lerp(shapeCurrentH[i], shapeTargetH[i], 0.05);

    // Color palettes by time of day
    let cBlue = color(165, 205, 225);     
    let cYellow = color(225, 225, 175);   
    let cAfternoon = color(235, 175, 130); 
    let cEvening = color(150, 110, 150);   
    let cNight = color(45, 60, 95);        

    // map() turns the layer number into a 0 to 1 value
    // so lerpColor() can mix two colors: 0 = first color, 1 = second color, this makes the color change slowly hour by hour
    let baseColor;
    if (i <= 11) {
      let amt = map(i, 1, 11, 0, 1);
      baseColor = lerpColor(cBlue, cYellow, amt);
    } else if (i <= 17) {
      let amt = map(i, 12, 17, 0, 1);
      baseColor = lerpColor(cAfternoon, cEvening, amt);
    } else {
      let amt = map(i, 18, 23, 0, 1);
      baseColor = lerpColor(cEvening, cNight, amt);
    }
    

    // Floating motion using sin(), this took me a while to figure it out! I wasn't sure which range of numbers to use for the sin() function, but I found that 0.02 worked well for a slow floating motion.
    let waveY = sin(frameCount * 0.02 + i) * 5; 

    //opacity level. at night it is more see-through so the layers do not feel too heavy
    let alphaVal = 75;
    if (h >= 18) {
      alphaVal = 45;
    }

    // Where this layer is drawn.
    // no hand: spread and gather are 0, so nothing changes
    // Paper: each layer flies out in its own direction (cos/sin of its number i).cos/sin of the layer number always gives the same direction so that's why i'm using cos/sin.
    let x = shapeX[i] + cos(i * 2.4) * 180 * spread;
    let y = shapeY[i] + sin(i * 2.4) * 180 * spread;

    // Rock: each layer moves to the center and gets a little smaller.
    x = lerp(x, width / 2, gather);
    y = lerp(y, height / 2, gather);
    let sizeScale = 1 - 0.3 * gather;

    // pick the paint color (with see-through level)
    fill(red(baseColor), green(baseColor), blue(baseColor), alphaVal); 
    // draw the paper at its position and size
    rect(x, y + waveY, shapeCurrentW[i] * sizeScale, shapeCurrentH[i] * sizeScale, 2); 
  }

  // 3. 1-second interval sparkling light particle
  if (s !== lastSecond) {
    sparkleX = width / 2 + random(-180, 180);
    sparkleY = height / 2 + random(-130, 130);
    sparkleAlpha = 220; 
    lastSecond = s;
  }
  // draw the little light while it is still visible
  // it gets 5 more see-through every frame, so it fades out slowly
  if (sparkleAlpha > 0) {
    fill(255, 90, 110, sparkleAlpha);
    rect(sparkleX, sparkleY, 16, 16, 2);
    sparkleAlpha = sparkleAlpha - 5; 
  }

  // 4. Clock display at bottom right
  // light text at night, dark text during the day
  if (h >= 18 || h < 6) {
    fill(210, 180);
  } else {
    fill(100, 180);
  }

  textSize(14);
  textAlign(RIGHT, BOTTOM);

  let displayM = m;
  if (m < 10) {
    displayM = "0" + m;
  }

  text(h + ":" + displayM, width - 30, height - 30);
}