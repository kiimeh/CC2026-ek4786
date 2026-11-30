// Weather around the world: one colored tile per city

let api = "https://api.openweathermap.org/data/2.5/weather?q=";
let cities = ["New York", "Seoul", "London", "Berlin", "Los Angeles", "Hong Kong", "Chicago", "Honolulu", "Paris"];
let units = "&units=imperial"; //imperial = fahrenheit
let k = "&appid=8c80831a4fa3a8431ba3caec47283c0d"; //key

let weatherList = []; // for storing incoming weather

function setup() {
  createCanvas(720, 780);

  // ask the API once for each city
  for (let i = 0; i < cities.length; i++) {
    loadJSON(api + cities[i] + units + k, gotData);
  }
}

function draw() {

  // one tile for each city (3 x 3)
  for (let i = 0; i < weatherList.length; i++) {
    let w = weatherList[i];
    let main = w.weather[0].main; // Clear, Clouds, Rain ...

    let x = (i % 3) * 240;
    let y = 60 + floor(i / 3) * 240;

    // colored tile with a 1px white border
    stroke(255);
    strokeWeight(1);
    fill(getColor(main));
    rect(x, y, 240, 240);
    noStroke(); // no border on the text

    // emoji icon
    fill(255);
    textAlign(CENTER);
    textSize(80);
    text(getEmoji(main), x + 120, y + 135);

    // city name (top left)
    textAlign(LEFT);
    textSize(18);
    text(w.name, x + 20, y + 32);

    // weather word (bottom left)
    textSize(14);
    text(main.toUpperCase(), x + 20, y + 228);

    // temperature in F (bottom right)
    textAlign(RIGHT);
    textSize(40);
    text(round(w.main.temp) + "°F", x + 220, y + 205);

    // temperature in C (small, under it)
    let c = (w.main.temp - 32) * 5 / 9;
    textSize(14);
    text(round(c) + "°C", x + 220, y + 228);
  }
}

function gotData(data) {
  // if something went wrong (like a wrong key), show it in the console
  if (data.main == undefined) {
    console.log(data);
    return;
  }
  weatherList.push(data);

  // coldest first (top left), hottest last (bottom right)
  weatherList.sort(function (a, b) {
    return a.main.temp - b.main.temp;
  });
}

function getEmoji(main) {
  if (main == "Clear") return "☀️";
  if (main == "Clouds") return "☁️";
  if (main == "Rain") return "🌧️";
  if (main == "Drizzle") return "🌦️";
  if (main == "Thunderstorm") return "⛈️";
  if (main == "Snow") return "❄️";
  return "😶‍🌫️"; // mist, fog, haze, smoke...
}

function getColor(main) {
  if (main == "Clear") return color(216, 115, 90);
  if (main == "Clouds") return color(150, 170, 200);
  if (main == "Rain") return color(125, 180, 178);
  if (main == "Drizzle") return color(140, 190, 170);
  if (main == "Thunderstorm") return color(130, 110, 150);
  if (main == "Snow") return color(145, 155, 160);
  return color(175, 165, 150); // mist, fog, haze, smoke...
}