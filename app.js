/* Stack & Snack — an offline r1 sandwich builder. No network, no accounts. */
(function () {
  "use strict";

  var BREAD = {
    sourdough: { adj: "Rustic", crust: "#F2BC66", crust2: "#D4862E", dark: "#9B5A20", crumb: "#FBE4B6" },
    brioche:   { adj: "Buttery", crust: "#F3BE6D", crust2: "#C8792C", dark: "#91501E", crumb: "#FBE2B1" },
    rye:       { adj: "Midnight", crust: "#9D6D4B", crust2: "#69432F", dark: "#4B2E20", crumb: "#D9B891" },
    bagel:     { adj: "Big City", crust: "#D9964C", crust2: "#A85F28", dark: "#73401F", crumb: "#F7DCA9" }
  };

  var FILL_H = { turkey: 12, cheese: 13, avocado: 12, bacon: 12, tomato: 12, lettuce: 16, egg: 12, pickles: 12 };
  var SAUCE_H = 6;

  var STEPS = [
    { kind: "bread", title: "Pick your bread", options: [
      { id: "sourdough", name: "Sourdough" }, { id: "brioche", name: "Brioche" },
      { id: "rye", name: "Rye" }, { id: "bagel", name: "Bagel" }
    ]},
    { kind: "filling", title: "Layer one", options: [
      { id: "turkey", name: "Turkey" }, { id: "cheese", name: "Cheese" },
      { id: "avocado", name: "Avocado" }, { id: "bacon", name: "Bacon" },
      { id: "tomato", name: "Tomato" }, { id: "lettuce", name: "Lettuce" },
      { id: "egg", name: "Fried egg" }, { id: "pickles", name: "Pickles" }
    ]},
    { kind: "filling", title: "Layer two", options: [
      { id: "turkey", name: "Turkey" }, { id: "cheese", name: "Cheese" },
      { id: "avocado", name: "Avocado" }, { id: "bacon", name: "Bacon" },
      { id: "tomato", name: "Tomato" }, { id: "lettuce", name: "Lettuce" },
      { id: "egg", name: "Fried egg" }, { id: "pickles", name: "Pickles" }
    ]},
    { kind: "filling", title: "Layer three", options: [
      { id: "turkey", name: "Turkey" }, { id: "cheese", name: "Cheese" },
      { id: "avocado", name: "Avocado" }, { id: "bacon", name: "Bacon" },
      { id: "tomato", name: "Tomato" }, { id: "lettuce", name: "Lettuce" },
      { id: "egg", name: "Fried egg" }, { id: "pickles", name: "Pickles" }
    ]},
    { kind: "sauce", title: "Sauce it up", options: [
      { id: "mayo", name: "Mayo" }, { id: "mustard", name: "Mustard" },
      { id: "pesto", name: "Pesto" }, { id: "hot", name: "Hot sauce" },
      { id: "none", name: "No sauce" }
    ]}
  ];

  var ACTIONS = [
    { id: "again", name: "Stack another" },
    { id: "tweak", name: "Tweak last" }
  ];

  var state = { step: 0, sel: 0, choices: [] };

  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var sandwich = document.getElementById("sandwich");
  var verdict = document.getElementById("verdict");
  var vName = document.getElementById("vName");
  var vVerdict = document.getElementById("vVerdict");
  var vMeter = document.getElementById("vMeter");
  var vScore = document.getElementById("vScore");
  var progress = document.getElementById("progress");
  var prompt = document.getElementById("prompt");
  var promptStep = document.getElementById("promptStep");
  var promptTitle = document.getElementById("promptTitle");
  var carousel = document.getElementById("carousel");
  var track = document.getElementById("track");
  var hintText = document.getElementById("hintText");
  var btnUndo = document.getElementById("btnUndo");
  var btnRestart = document.getElementById("btnRestart");

  /* ──────────────────────────────────────────────────
     Sandwich artwork — all inline SVG, no external art
     ────────────────────────────────────────────────── */

  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="g-sourdough" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2BC66"/><stop offset="1" stop-color="#D4862E"/></linearGradient>' +
      '<linearGradient id="g-brioche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3BE6D"/><stop offset="1" stop-color="#C8792C"/></linearGradient>' +
      '<linearGradient id="g-rye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9D6D4B"/><stop offset="1" stop-color="#69432F"/></linearGradient>' +
      '<linearGradient id="g-bagel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9964C"/><stop offset="1" stop-color="#A85F28"/></linearGradient>' +
      '<radialGradient id="g-plate" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#FFFDF5"/><stop offset="1" stop-color="#F0DBB3"/></radialGradient>' +
      '</defs>';
  }

  function plateArt() {
    return '<ellipse cx="120" cy="101" rx="90" ry="10" fill="#9A642C" opacity=".24"/>' +
      '<ellipse cx="120" cy="98" rx="84" ry="8.2" fill="url(#g-plate)" stroke="#DBB981" stroke-width="1"/>' +
      '<ellipse cx="120" cy="96.2" rx="69" ry="5" fill="#E9CFA2" opacity=".62"/>' +
      '<ellipse cx="120" cy="91" rx="66" ry="5.5" fill="#8B5724" opacity=".16"/>';
  }

  function breadDetails(id, y, top) {
    var s = "";
    if (id === "sourdough") {
      s += '<path d="M73,' + (y + 9) + ' q10,-5 20,0 M101,' + (y + 7) + ' q10,-5 20,0 M129,' + (y + 7) + ' q10,-5 20,0 M157,' + (y + 9) + ' q8,-4 16,0" fill="none" stroke="#FFE9BD" stroke-width="2" stroke-linecap="round"/>';
      s += '<circle cx="66" cy="' + (y + 6) + '" r="1.25" fill="#FFF1D2"/><circle cx="93" cy="' + (y + 13) + '" r="1.25" fill="#FFF1D2"/><circle cx="139" cy="' + (y + 13) + '" r="1.25" fill="#FFF1D2"/><circle cx="169" cy="' + (y + 6) + '" r="1.25" fill="#FFF1D2"/>';
    } else if (id === "brioche") {
      s += '<ellipse cx="94" cy="' + (y + 6) + '" rx="24" ry="4" fill="#FFE3AA" opacity=".56" transform="rotate(-6 94 ' + (y + 6) + ')"/>';
      s += '<circle cx="115" cy="' + (y + 4) + '" r="1.2" fill="#FFF4DC"/><circle cx="130" cy="' + (y + 8) + '" r="1.2" fill="#FFF4DC"/><circle cx="148" cy="' + (y + 5) + '" r="1.2" fill="#FFF4DC"/><circle cx="104" cy="' + (y + 11) + '" r="1.2" fill="#FFF4DC"/><circle cx="161" cy="' + (y + 10) + '" r="1.2" fill="#FFF4DC"/><circle cx="82" cy="' + (y + 12) + '" r="1.2" fill="#FFF4DC"/><circle cx="174" cy="' + (y + 7) + '" r="1.2" fill="#FFF4DC"/>';
    } else if (id === "rye") {
      s += '<ellipse cx="82" cy="' + (y + 7) + '" rx="15" ry="2.6" fill="#C79A73" opacity=".5"/><ellipse cx="144" cy="' + (y + 6) + '" rx="20" ry="2.8" fill="#C79A73" opacity=".45"/>';
      s += '<circle cx="108" cy="' + (y + 9) + '" r="1.1" fill="#D7B38C"/><circle cx="120" cy="' + (y + 5) + '" r="1.1" fill="#D7B38C"/><circle cx="132" cy="' + (y + 11) + '" r="1.1" fill="#D7B38C"/><circle cx="157" cy="' + (y + 10) + '" r="1.1" fill="#D7B38C"/><circle cx="98" cy="' + (y + 12) + '" r="1.1" fill="#D7B38C"/><circle cx="174" cy="' + (y + 8) + '" r="1.1" fill="#D7B38C"/>';
    } else if (id === "bagel") {
      if (top) {
        s += '<ellipse cx="120" cy="' + (y + 7.5) + '" rx="19" ry="5.5" fill="#73401F"/>' +
          '<ellipse cx="120" cy="' + (y + 8) + '" rx="18" ry="4" fill="#4B2918" opacity=".68"/>' +
          '<path d="M104,' + (y + 5.2) + ' q16,-3.2 32,0" fill="none" stroke="#F4C987" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>';
      } else {
        s += '<ellipse cx="120" cy="' + (y + 7) + '" rx="34" ry="2.4" fill="#8D4F22" opacity=".55"/>';
      }
      s += '<circle cx="73" cy="' + (y + 8) + '" r="1.2" fill="#FFF4DC"/><circle cx="89" cy="' + (y + 5) + '" r="1.2" fill="#FFF4DC"/><circle cx="152" cy="' + (y + 5) + '" r="1.2" fill="#FFF4DC"/><circle cx="170" cy="' + (y + 9) + '" r="1.2" fill="#FFF4DC"/><circle cx="183" cy="' + (y + 6) + '" r="1.2" fill="#FFF4DC"/>';
    }
    return s;
  }

  function bottomBread(id, y) {
    var b = BREAD[id];
    return '<g>' +
      '<path d="M47,' + (y + 8) + ' C50,' + (y + 2) + ' 80,' + y + ' 120,' + y + ' C160,' + y + ' 190,' + (y + 2) + ' 193,' + (y + 8) + ' C194,' + (y + 13) + ' 173,' + (y + 14) + ' 120,' + (y + 14) + ' C67,' + (y + 14) + ' 46,' + (y + 13) + ' 47,' + (y + 8) + 'Z" fill="url(#g-' + id + ')" stroke="' + b.dark + '" stroke-width="1.5"/>' +
      '<path d="M54,' + (y + 7) + ' C72,' + (y + 3) + ' 168,' + (y + 3) + ' 186,' + (y + 7) + ' L183,' + (y + 10) + ' C160,' + (y + 6) + ' 80,' + (y + 6) + ' 57,' + (y + 10) + 'Z" fill="' + b.crumb + '" opacity=".92"/>' +
      '<path d="M56,' + (y + 12) + ' C80,' + (y + 9) + ' 160,' + (y + 9) + ' 184,' + (y + 12) + '" fill="none" stroke="' + b.dark + '" stroke-width="1" opacity=".22" stroke-linecap="round"/>' +
      '</g>';
  }

  function topBread(id, y) {
    var b = BREAD[id];
    return '<g>' +
      '<path d="M46,' + (y + 14) + ' C46,' + (y + 4) + ' 78,' + y + ' 120,' + y + ' C162,' + y + ' 194,' + (y + 4) + ' 194,' + (y + 14) + ' C194,' + (y + 18) + ' 168,' + (y + 18) + ' 120,' + (y + 18) + ' C72,' + (y + 18) + ' 46,' + (y + 18) + ' 46,' + (y + 14) + 'Z" fill="url(#g-' + id + ')" stroke="' + b.dark + '" stroke-width="1.5"/>' +
      '<path d="M52,' + (y + 14) + ' C78,' + (y + 17) + ' 162,' + (y + 17) + ' 188,' + (y + 14) + '" fill="none" stroke="' + b.crumb + '" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>' +
      breadDetails(id, y, true) +
      '</g>';
  }

  function layerTurkey(y) {
    return '<g>' +
      '<path d="M49,' + (y + 8) + ' C63,' + (y + 2) + ' 78,' + (y + 10) + ' 94,' + (y + 6) + ' C110,' + (y + 2) + ' 126,' + (y + 8) + ' 142,' + (y + 5) + ' C158,' + (y + 2) + ' 174,' + (y + 8) + ' 190,' + (y + 6) + ' L188,' + (y + 12) + ' C172,' + (y + 14) + ' 158,' + (y + 9) + ' 144,' + (y + 11) + ' C128,' + (y + 14) + ' 112,' + (y + 10) + ' 96,' + (y + 13) + ' C80,' + (y + 16) + ' 64,' + (y + 11) + ' 51,' + (y + 12) + 'Z" fill="#F3B7A4" stroke="#C97E68" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M62,' + (y + 8) + ' C78,' + (y + 4) + ' 92,' + (y + 10) + ' 108,' + (y + 7) + ' C124,' + (y + 4) + ' 138,' + (y + 9) + ' 154,' + (y + 7) + ' C168,' + (y + 5) + ' 178,' + (y + 8) + ' 184,' + (y + 8) + '" fill="none" stroke="#FFD9CB" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M72,' + (y + 11) + ' C86,' + (y + 8) + ' 100,' + (y + 12) + ' 114,' + (y + 10) + ' C130,' + (y + 8) + ' 144,' + (y + 12) + ' 158,' + (y + 10) + '" fill="none" stroke="#D9937F" stroke-width="1" stroke-linecap="round" opacity=".7"/>' +
      '</g>';
  }

  function layerCheese(y) {
    return '<g>' +
      '<path d="M55,' + (y + 1) + ' L185,' + (y + 1) + ' L185,' + (y + 8) + ' C178,' + (y + 15) + ' 169,' + (y + 11) + ' 161,' + (y + 8) + ' C151,' + (y + 4) + ' 148,' + (y + 12) + ' 138,' + (y + 14) + ' C130,' + (y + 15) + ' 128,' + (y + 8) + ' 120,' + (y + 7) + ' C110,' + (y + 5) + ' 104,' + (y + 5) + ' 98,' + (y + 8) + ' C92,' + (y + 11) + ' 86,' + (y + 14) + ' 80,' + (y + 10) + ' C74,' + (y + 7) + ' 66,' + (y + 11) + ' 60,' + (y + 8) + 'Z" fill="#F8C43C" stroke="#D49A1C" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<circle cx="86" cy="' + (y + 5) + '" r="2.2" fill="#E6AB22"/><circle cx="112" cy="' + (y + 4) + '" r="1.7" fill="#E6AB22"/><circle cx="152" cy="' + (y + 5) + '" r="2.1" fill="#E6AB22"/><circle cx="171" cy="' + (y + 4) + '" r="1.5" fill="#E6AB22"/>' +
      '<path d="M66,' + (y + 3.4) + ' H100" stroke="#FFE08C" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>' +
      '</g>';
  }

  function layerAvocado(y) {
    return '<g>' +
      '<ellipse cx="77" cy="' + (y + 7) + '" rx="24" ry="6" fill="#4E8C37"/><ellipse cx="77" cy="' + (y + 7) + '" rx="20" ry="4.1" fill="#A5D06A"/>' +
      '<ellipse cx="111" cy="' + (y + 8) + '" rx="27" ry="6.2" fill="#4E8C37"/><ellipse cx="111" cy="' + (y + 8) + '" rx="23" ry="4.3" fill="#B9DA78"/>' +
      '<ellipse cx="150" cy="' + (y + 8) + '" rx="25" ry="6" fill="#4E8C37"/><ellipse cx="150" cy="' + (y + 8) + '" rx="21" ry="4.1" fill="#A5D06A"/>' +
      '<circle cx="69" cy="' + (y + 6) + '" r="1.1" fill="#E4F4B6"/><circle cx="139" cy="' + (y + 6) + '" r="1.1" fill="#E4F4B6"/><circle cx="164" cy="' + (y + 6) + '" r="1.1" fill="#E4F4B6"/>' +
      '</g>';
  }

  function layerBacon(y) {
    return '<g>' +
      '<path d="M48,' + (y + 4) + ' C68,' + y + ' 86,' + (y + 9) + ' 108,' + (y + 4) + ' C130,' + y + ' 151,' + (y + 8) + ' 190,' + (y + 3) + ' L190,' + (y + 8) + ' C170,' + (y + 13) + ' 150,' + (y + 7) + ' 130,' + (y + 11) + ' C108,' + (y + 15) + ' 88,' + (y + 5) + ' 52,' + (y + 10) + 'Z" fill="#B64231" stroke="#7F2B20" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M54,' + (y + 7) + ' C74,' + (y + 3) + ' 88,' + (y + 11) + ' 110,' + (y + 7) + ' C134,' + (y + 3) + ' 151,' + (y + 11) + ' 185,' + (y + 6) + '" fill="none" stroke="#F5BE9F" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M106,' + (y + 2.5) + ' C130,' + (y - 1) + ' 151,' + (y + 6) + ' 190,' + (y + 1.8) + ' L190,' + (y + 5) + ' C154,' + (y + 9) + ' 130,' + (y + 3) + ' 106,' + (y + 6) + 'Z" fill="#C9523E" stroke="#7F2B20" stroke-width="1.1" stroke-linejoin="round"/>' +
      '</g>';
  }

  function layerTomato(y) {
    var out = '<g>';
    [82, 120, 158].forEach(function (cx, i) {
      var cy = y + 7 + (i === 1 ? 0.5 : 0);
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="10.5" fill="#D84431" stroke="#9E2C21" stroke-width="1.2"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="7.4" fill="#EF6547"/>' +
        '<circle cx="' + (cx - 3) + '" cy="' + (cy - 1) + '" r="1.1" fill="#FFD8A2"/><circle cx="' + (cx + 3) + '" cy="' + (cy + 1) + '" r="1.1" fill="#FFD8A2"/>' +
        '<path d="M' + (cx - 3.5) + ',' + (cy - 3) + ' q3.5,-2 7,0" fill="none" stroke="#B82F25" stroke-width="1" stroke-linecap="round" opacity=".65"/>';
    });
    return out + '</g>';
  }

  function layerLettuce(y) {
    return '<g>' +
      '<path d="M46,' + (y + 9) + ' C52,' + (y + 1) + ' 61,' + (y + 11) + ' 70,' + (y + 4) + ' C79,' + (y + 13) + ' 88,' + (y + 3) + ' 97,' + (y + 9) + ' C106,' + (y + 15) + ' 114,' + (y + 3) + ' 123,' + (y + 9) + ' C132,' + (y + 14) + ' 141,' + (y + 3) + ' 150,' + (y + 8) + ' C160,' + (y + 13) + ' 168,' + (y + 3) + ' 177,' + (y + 8) + ' C186,' + (y + 12) + ' 192,' + (y + 5) + ' 194,' + (y + 10) + ' C192,' + (y + 16) + ' 181,' + (y + 12) + ' 172,' + (y + 16) + ' C161,' + (y + 20) + ' 152,' + (y + 12) + ' 143,' + (y + 17) + ' C132,' + (y + 21) + ' 123,' + (y + 12) + ' 114,' + (y + 17) + ' C103,' + (y + 21) + ' 94,' + (y + 13) + ' 85,' + (y + 16) + ' C74,' + (y + 19) + ' 66,' + (y + 12) + ' 57,' + (y + 14) + 'Z" fill="#7DBD48" stroke="#4C8D30" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M63,' + (y + 10) + ' q5,4 8,1 M89,' + (y + 10) + ' q6,5 10,0 M117,' + (y + 10) + ' q6,5 10,0 M146,' + (y + 10) + ' q6,4 10,0 M173,' + (y + 10) + ' q5,4 9,0" fill="none" stroke="#C4E58E" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g>';
  }

  function layerEgg(y) {
    return '<g>' +
      '<path d="M50,' + (y + 7) + ' C54,' + (y + 1) + ' 68,' + (y + 3) + ' 78,' + (y + 5) + ' C90,' + (y + 1) + ' 104,' + (y + 4) + ' 116,' + (y + 5) + ' C128,' + (y + 1) + ' 142,' + (y + 4) + ' 155,' + (y + 5) + ' C170,' + (y + 2) + ' 186,' + (y + 4) + ' 189,' + (y + 8) + ' C191,' + (y + 12) + ' 178,' + (y + 12) + ' 166,' + (y + 10) + ' C154,' + (y + 13) + ' 142,' + (y + 11) + ' 130,' + (y + 12) + ' C116,' + (y + 14) + ' 102,' + (y + 11) + ' 90,' + (y + 13) + ' C78,' + (y + 14) + ' 66,' + (y + 10) + ' 56,' + (y + 12) + 'Z" fill="#FFFDF4" stroke="#DCCFB9" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<ellipse cx="121" cy="' + (y + 8) + '" rx="11" ry="5.2" fill="#F5B62B" stroke="#D99516" stroke-width="1"/>' +
      '<ellipse cx="118" cy="' + (y + 6.8) + '" rx="3" ry="1.3" fill="#FFDA75" opacity=".8"/>' +
      '</g>';
  }

  function layerPickles(y) {
    var out = '<g>';
    [[73, 10.5], [105, 11.5], [139, 11], [171, 10]].forEach(function (p) {
      out += '<circle cx="' + p[0] + '" cy="' + (y + 8) + '" r="' + p[1] + '" fill="#5F9C3E" stroke="#3C7027" stroke-width="1.2"/>' +
        '<circle cx="' + p[0] + '" cy="' + (y + 8) + '" r="' + (p[1] - 3) + '" fill="#9CCB68"/>' +
        '<circle cx="' + (p[0] - 3) + '" cy="' + (y + 6) + '" r="1.1" fill="#4C7C2B"/><circle cx="' + (p[0] + 3) + '" cy="' + (y + 9) + '" r="1.1" fill="#4C7C2B"/>';
    });
    return out + '</g>';
  }

  function fillingLayer(id, y) {
    if (id === "turkey") return layerTurkey(y);
    if (id === "cheese") return layerCheese(y);
    if (id === "avocado") return layerAvocado(y);
    if (id === "bacon") return layerBacon(y);
    if (id === "tomato") return layerTomato(y);
    if (id === "lettuce") return layerLettuce(y);
    if (id === "egg") return layerEgg(y);
    if (id === "pickles") return layerPickles(y);
    return "";
  }

  function layerSauce(id, y) {
    var d;
    if (id === "mayo") {
      d = "M58," + (y + 3) + " C68," + (y + 8) + " 76," + (y - 1) + " 86," + (y + 3) + " S104," + (y + 7) + " 112," + (y + 2) + " S130," + (y - 1) + " 138," + (y + 4) + " S156," + (y + 7) + " 164," + (y + 2) + " S180," + y + " 186," + (y + 4);
      return '<g><path d="' + d + '" fill="none" stroke="#D9BE98" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="' + d + '" fill="none" stroke="#FFF9E9" stroke-width="4.2" stroke-linecap="round"/><circle cx="94" cy="' + (y + 7) + '" r="2.4" fill="#FFF9E9"/><circle cx="153" cy="' + (y + 7) + '" r="2.2" fill="#FFF9E9"/></g>';
    }
    if (id === "mustard") {
      d = "M58," + (y + 3) + " C68," + (y + 8) + " 76," + (y - 1) + " 86," + (y + 3) + " S104," + (y + 7) + " 112," + (y + 2) + " S130," + (y - 1) + " 138," + (y + 4) + " S156," + (y + 7) + " 164," + (y + 2) + " S180," + y + " 186," + (y + 4);
      return '<g><path d="' + d + '" fill="none" stroke="#AD7405" stroke-width="5.8" stroke-linecap="round" opacity=".6"/><path d="' + d + '" fill="none" stroke="#F5BA2A" stroke-width="4.2" stroke-linecap="round"/><circle cx="94" cy="' + (y + 7) + '" r="2.3" fill="#F5BA2A"/><circle cx="153" cy="' + (y + 7) + '" r="2.2" fill="#F5BA2A"/></g>';
    }
    if (id === "pesto") {
      return '<g>' +
        '<path d="M58,' + (y + 5) + ' C68,' + (y + 1) + ' 76,' + (y + 8) + ' 88,' + (y + 4) + ' C100,' + (y + 1) + ' 108,' + (y + 8) + ' 122,' + (y + 4) + ' C136,' + (y + 1) + ' 146,' + (y + 8) + ' 160,' + (y + 4) + ' C172,' + (y + 1) + ' 180,' + (y + 6) + ' 186,' + (y + 4) + ' L184,' + (y + 9) + ' C174,' + (y + 12) + ' 164,' + (y + 7) + ' 152,' + (y + 10) + ' C140,' + (y + 12) + ' 130,' + (y + 6) + ' 118,' + (y + 10) + ' C104,' + (y + 12) + ' 94,' + (y + 7) + ' 82,' + (y + 10) + ' C72,' + (y + 11) + ' 64,' + (y + 8) + ' 58,' + (y + 9) + 'Z" fill="#5E9D3F" stroke="#3E7429" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<circle cx="84" cy="' + (y + 6) + '" r="1.4" fill="#D8EBA5"/><circle cx="119" cy="' + (y + 7) + '" r="1.4" fill="#D8EBA5"/><circle cx="153" cy="' + (y + 6) + '" r="1.4" fill="#D8EBA5"/>' +
        '<circle cx="101" cy="' + (y + 7) + '" r="1.2" fill="#F0D77E"/><circle cx="139" cy="' + (y + 7) + '" r="1.2" fill="#F0D77E"/>' +
        '</g>';
    }
    if (id === "hot") {
      return '<g>' +
        '<path d="M58,' + (y + 4) + ' C68,' + (y + 8) + ' 76,' + (y + 1) + ' 88,' + (y + 5) + ' C100,' + (y + 8) + ' 108,' + (y + 1) + ' 122,' + (y + 5) + ' C136,' + (y + 8) + ' 148,' + (y + 1) + ' 162,' + (y + 5) + ' C174,' + (y + 8) + ' 182,' + (y + 3) + ' 187,' + (y + 5) + ' L184,' + (y + 8) + ' C176,' + (y + 12) + ' 164,' + (y + 5) + ' 150,' + (y + 10) + ' C138,' + (y + 13) + ' 130,' + (y + 6) + ' 118,' + (y + 10) + ' C104,' + (y + 13) + ' 94,' + (y + 6) + ' 82,' + (y + 10) + ' C72,' + (y + 12) + ' 62,' + (y + 7) + ' 58,' + (y + 9) + 'Z" fill="#D93F2E" stroke="#8F241B" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M66,' + (y + 4.5) + ' C75,' + (y + 6.5) + ' 80,' + (y + 2.5) + ' 88,' + (y + 5.5) + '" fill="none" stroke="#FF9A78" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>' +
        '<circle cx="109" cy="' + (y + 8) + '" r="2.1" fill="#D93F2E"/><circle cx="145" cy="' + (y + 8) + '" r="2" fill="#D93F2E"/>' +
        '</g>';
    }
    return "";
  }

  function sparkle(x, y, scale, cls) {
    return '<g class="sparkle ' + (cls || "") + '" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      '<path d="M0,-7 C1.2,-2 2,-1.2 7,0 C2,1.2 1.2,2 0,7 C-1.2,2 -2,1.2 -7,0 C-2,-1.2 -1.2,-2 0,-7Z" fill="#FFF8DD" stroke="#E7A43C" stroke-width="1.2"/>' +
      '</g>';
  }

  function finalDecor(topY) {
    var s = "";
    s += '<g class="steam"><path d="M90,' + (topY - 3) + ' c-4,-4 4,-5 0,-9" fill="none" stroke="#FFFDF3" stroke-width="2.4" stroke-linecap="round"/></g>';
    s += '<g class="steam s2"><path d="M108,' + (topY - 3) + ' c-4,-4 4,-5 0,-9" fill="none" stroke="#FFFDF3" stroke-width="2.4" stroke-linecap="round"/></g>';
    s += '<g class="steam s3"><path d="M126,' + (topY - 3) + ' c-4,-4 4,-5 0,-9" fill="none" stroke="#FFFDF3" stroke-width="2.4" stroke-linecap="round"/></g>';
    s += sparkle(35, 41, 0.92, "") + sparkle(203, 36, 0.74, "sp2") + sparkle(210, 65, 0.56, "sp3") + sparkle(29, 70, 0.52, "sp2");
    return s;
  }

  function finalFlag(topY) {
    var fy = topY - 12;
    return '<g>' +
      '<line x1="156" y1="' + (topY + 4) + '" x2="156" y2="' + fy + '" stroke="#6B4428" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M156,' + fy + ' L178,' + (fy + 5.5) + ' L156,' + (fy + 11) + 'Z" fill="#E9573F" stroke="#A73125" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<circle cx="156" cy="' + fy + '" r="2.8" fill="#F4B93D" stroke="#6B4428" stroke-width="1.2"/>' +
      '</g>';
  }

  function emptyHero() {
    return plateArt() +
      '<g opacity=".52">' +
      '<path d="M47,28 C47,16 78,12 120,12 C162,12 193,16 193,28 C193,33 166,35 120,35 C74,35 47,33 47,28Z" fill="#FFFBF0" stroke="#C58A48" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<path d="M50,76 C53,71 81,69 120,69 C159,69 187,71 190,76 C191,81 170,82 120,82 C70,82 49,81 50,76Z" fill="#FFFBF0" stroke="#C58A48" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '</g>' +
      '<path d="M120,43v13m0,0-5-5m5,5 5-5" fill="none" stroke="#C58A48" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".78"/>' +
      '<path d="M102,51c5-3 10-3 15-1M123,50c5-2 10-2 15 1" fill="none" stroke="#D59A52" stroke-width="1.7" stroke-linecap="round" opacity=".56"/>' +
      sparkle(48, 16, 0.6, "") + sparkle(196, 22, 0.48, "sp2");
  }

  function renderSandwichArt(isFinal) {
    var c = state.choices;
    var out = svgDefs() + plateArt();
    if (!c.length) {
      out += emptyHero();
      return out;
    }
    var y = 90;
    y -= 14;
    out += bottomBread(c[0], y);

    for (var i = 1; i <= 3; i++) {
      if (!c[i]) break;
      y -= 1;
      y -= FILL_H[c[i]];
      out += fillingLayer(c[i], y);
    }
    if (c[4] && c[4] !== "none") {
      y -= 1;
      y -= SAUCE_H;
      out += layerSauce(c[4], y);
    }

    var topY = isFinal ? y - 17 : y - 24;
    out += topBread(c[0], topY);
    if (isFinal) {
      out += finalDecor(topY);
      out += finalFlag(topY);
    }
    return out;
  }

  /* ──────────────────────────────────────────────────
     Small option icons
     ────────────────────────────────────────────────── */

  function optionIcon(kind, id) {
    if (kind === "bread") {
      if (id === "sourdough") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 30c0-12 6-19 15-19s15 7 15 19c0 3-4 4-15 4S5 33 5 30Z" fill="#E3A047" stroke="#4C2D1A" stroke-width="2"/><path d="M12 23c4 2 12 2 16 0M14 17c3 2 8 2 11 0" stroke="#FBE4B3" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      if (id === "brioche") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 29c0-5 4-7 8-7h12c4 0 8 2 8 7 0 4-5 5-14 5S6 33 6 29Z" fill="#D68A37" stroke="#4C2D1A" stroke-width="2"/><path d="M9 22c1-8 6-13 11-13s10 5 11 13c-4-2-18-2-22 0Z" fill="#EAAE58" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M14 16c3 1 7 1 11 0" stroke="#FFE5B4" stroke-width="2" stroke-linecap="round"/></svg>';
      if (id === "rye") return '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="23" rx="16" ry="12" fill="#84563C" stroke="#3F271A" stroke-width="2"/><path d="M10 24c6 2 14 2 20 0" stroke="#C79871" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="14" cy="19" r="1" fill="#E6C39F"/><circle cx="23" cy="16" r="1" fill="#E6C39F"/><circle cx="28" cy="24" r="1" fill="#E6C39F"/></svg>';
      return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="15" fill="#D49148" stroke="#4C2D1A" stroke-width="2"/><circle cx="20" cy="21" r="6.5" fill="#FFF4DB" stroke="#4C2D1A" stroke-width="2"/><path d="M12 16c4-1 8-4 10-7M26 14c1 3 3 5 5 7" stroke="#FFE5B4" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (kind === "filling") {
      if (id === "turkey") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 17c6-5 10 4 16 0s10 4 15 0v8c-5 4-9-4-15 0s-11-3-16 0Z" fill="#F3B7A4" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M8 25c6-3 9 3 14 0s8 3 12 0v4c-4 3-8-3-12 0s-9-3-14 0Z" fill="#E7917C" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/></svg>';
      if (id === "cheese") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 12h28v14l-4 7-3-8-3 9-2-9-4 7-2-9-5 1-2-6Z" fill="#F8C43C" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="18" r="2" fill="#DDA11C"/><circle cx="25" cy="17" r="1.7" fill="#DDA11C"/><circle cx="20" cy="23" r="1.5" fill="#DDA11C"/></svg>';
      if (id === "avocado") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5c7 0 13 8 13 17 0 7-5 12-13 12S7 29 7 22C7 13 13 5 20 5Z" fill="#5A963E" stroke="#4C2D1A" stroke-width="2"/><path d="M20 9c5 0 9 6 9 13 0 5-3 8-9 8s-9-3-9-8c0-7 4-13 9-13Z" fill="#AED66E"/><circle cx="20" cy="24" r="4.5" fill="#6B452A"/></svg>';
      if (id === "bacon") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 13c7-4 10 5 17 1s9 4 13 1v8c-5 3-8-5-14-1s-11-4-16 0Z" fill="#B94332" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M7 18c6-3 9 4 15 0s9 3 11 1M7 23c5-3 9 4 14 0s9 3 12 0" fill="none" stroke="#F4B79F" stroke-width="2" stroke-linecap="round"/></svg>';
      if (id === "tomato") return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="15" fill="#E7543C" stroke="#4C2D1A" stroke-width="2"/><circle cx="20" cy="22" r="10.5" fill="#F47A5D"/><path d="M20 14l2.5 4 4.5-1-2 4 3 3.5-4.5.5-1 4.5-3-3.5-4.5 1 1.5-4.5-3.5-3 4.5-1Z" fill="#7CA94A" stroke="#4C2D1A" stroke-width="1.4" stroke-linejoin="round"/></svg>';
      if (id === "lettuce") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 24c3-9 7 0 10-7s7 5 11-1 8 4 11-3 6 2 1 7-6 8-12 5-7 6-13 2-8 2-12 1Z" fill="#7FBE4D" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M10 24c3-2 4 1 7-1M21 24c3-2 5 1 8-1" stroke="#C4E58E" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      if (id === "egg") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 23c0-8 5-14 11-12 3-3 8-1 10 1 4-1 8 2 9 6 2 3 0 8-4 9-4 2-6-1-10 0-5 1-8-2-12 0-2 1-4 0-4-4Z" fill="#FFFDF4" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><circle cx="21" cy="22" r="5.5" fill="#F5B62B" stroke="#4C2D1A" stroke-width="1.6"/></svg>';
      return '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="22" rx="16" ry="11" fill="#6BA33F" stroke="#4C2D1A" stroke-width="2"/><ellipse cx="20" cy="22" rx="11" ry="7" fill="#A8CD70"/><circle cx="15" cy="22" r="1.1" fill="#4C7C2B"/><circle cx="21" cy="20" r="1.1" fill="#4C7C2B"/><circle cx="25" cy="24" r="1.1" fill="#4C7C2B"/></svg>';
    }
    if (kind === "sauce") {
      if (id === "mayo") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v5l5 6v17a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V16l5-6Z" fill="#FFF8E7" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M10 22h20" stroke="#E8D2AC" stroke-width="2"/><path d="M17 12h6" stroke="#4C2D1A" stroke-width="2" stroke-linecap="round"/></svg>';
      if (id === "mustard") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v5l5 6v17a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V16l5-6Z" fill="#F4B93D" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M20 18l4 4-4 4-4-4Z" fill="#FFF0BE" stroke="#4C2D1A" stroke-width="1.5"/><path d="M17 12h6" stroke="#4C2D1A" stroke-width="2" stroke-linecap="round"/></svg>';
      if (id === "pesto") return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="11" width="20" height="24" rx="4" fill="#6CA442" stroke="#4C2D1A" stroke-width="2"/><rect x="12" y="6" width="16" height="6" rx="2" fill="#E7C58D" stroke="#4C2D1A" stroke-width="2"/><path d="M15 22c3-4 7-4 10 0M15 27c3 3 7 3 10 0" fill="none" stroke="#C7E28B" stroke-width="2" stroke-linecap="round"/></svg>';
      if (id === "hot") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v5l5 6v17a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V16l5-6Z" fill="#E9573F" stroke="#4C2D1A" stroke-width="2" stroke-linejoin="round"/><path d="M20 17c3 3 4 5 2 8-1 2-4 2-5 0-1-3 1-5 3-8Z" fill="#FFD15A" stroke="#4C2D1A" stroke-width="1.4"/><path d="M17 12h6" stroke="#4C2D1A" stroke-width="2" stroke-linecap="round"/></svg>';
      return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#FFF8E7" stroke="#4C2D1A" stroke-width="2"/><path d="M9.5 9.5l21 21" stroke="#4C2D1A" stroke-width="2.4" stroke-linecap="round"/><path d="M20 11c2 4 6 6 5 11-1 4-5 6-9 4-4-2-4-7-1-10 2-2 3-3 5-5Z" fill="#D8C6AC" stroke="#4C2D1A" stroke-width="1.5"/></svg>';
    }
    if (kind === "action") {
      if (id === "again") return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M31 16A12 12 0 1 0 32 25" fill="none" stroke="#4C2D1A" stroke-width="3" stroke-linecap="round"/><path d="M32 7v9h-9" fill="none" stroke="#4C2D1A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 29l3-9L27 5l8 8-15 15-9 3Z" fill="#F4B93D" stroke="#4C2D1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 8l8 8M12 20l8 8" fill="none" stroke="#4C2D1A" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    return "";
  }

  /* ──────────────────────────────────────────────────
     Verdict generator
     ────────────────────────────────────────────────── */

  function uniqueFillings(f) {
    var seen = {};
    var out = [];
    f.forEach(function (id) { if (!seen[id]) { seen[id] = 1; out.push(id); } });
    return out;
  }

  function makeVerdict(c) {
    var fill = uniqueFillings([c[1], c[2], c[3]]);
    var has = function (id) { return fill.indexOf(id) !== -1; };
    var core;
    if (c[1] === c[2] && c[2] === c[3]) {
      var triple = { turkey: "Turkey", cheese: "Cheese", avocado: "Avocado", bacon: "Bacon", tomato: "Tomato", lettuce: "Lettuce", egg: "Egg", pickles: "Pickle" };
      core = "Triple " + triple[c[1]];
    } else if (has("bacon") && has("egg")) {
      core = "Bacon & Egg Bonanza";
    } else if (has("avocado") && has("egg")) {
      core = "Brunch Boss";
    } else if (has("bacon")) {
      core = "Smokey Stack";
    } else if (has("avocado")) {
      core = "Garden Glow";
    } else if (has("turkey") && has("cheese")) {
      core = "Deli Classic";
    } else if (has("cheese") && has("tomato")) {
      core = "Pizza Pal";
    } else if (has("turkey")) {
      core = "Turkey Trot";
    } else if (has("cheese")) {
      core = "Cheese Dream";
    } else {
      core = "Veggie Voyage";
    }

    var finish = { mayo: "Classic", mustard: "Zinger", pesto: "Garden Party", hot: "Firecracker", none: "Purist" }[c[4]];
    var name = "The " + BREAD[c[0]].adj + " " + core + " " + finish;

    var verdict = {
      mayo: "Cool, creamy and classic. This one would sell out at lunch.",
      mustard: "Sharp, sunny and seriously snackable. A proper zinger.",
      pesto: "Fresh, green and a little bit fancy. Excellent stacksmanship.",
      hot: "Five-alarm flavor. Your taste buds are calling the fire department.",
      none: "No sauce, no nonsense. Pure, unfiltered sandwich confidence."
    }[c[4]];

    var score = 7.8;
    score += fill.length * 0.34;
    if (has("cheese")) score += 0.34;
    if (has("bacon")) score += 0.4;
    if (has("avocado")) score += 0.18;
    if (c[4] !== "none") score += 0.28;
    if (c[4] === "pesto" || c[4] === "hot") score += 0.14;
    if (fill.length === 3) score += 0.24;
    if (c[1] === c[2] && c[2] === c[3]) score += 0.16;
    score = Math.min(9.9, score);

    return { name: name, verdict: verdict, score: score };
  }

  /* ──────────────────────────────────────────────────
     Rendering
     ────────────────────────────────────────────────── */

  function currentOptions() {
    return state.step < STEPS.length ? STEPS[state.step].options : ACTIONS;
  }

  function renderProgress() {
    var html = "";
    for (var i = 0; i < STEPS.length; i++) {
      var cls = state.step === STEPS.length ? "done" : (i < state.step ? "done" : (i === state.step ? "on" : ""));
      html += '<i class="' + cls + '"></i>';
    }
    progress.innerHTML = html;
  }

  function renderOptions() {
    var opts = currentOptions();
    var isFinal = state.step === STEPS.length;
    var kind = isFinal ? "action" : STEPS[state.step].kind;
    var html = "";
    for (var i = 0; i < opts.length; i++) {
      var on = i === state.sel;
      html += '<button type="button" class="opt' + (on ? " on" : "") + (isFinal ? " action" : "") + '" data-i="' + i + '" role="option" aria-selected="' + (on ? "true" : "false") + '">' +
        optionIcon(kind, opts[i].id) + '<span>' + opts[i].name + '</span></button>';
    }
    track.innerHTML = html;
    centerSelected();
  }

  function centerSelected() {
    var card = track.children[state.sel];
    if (!card) return;
    var target = carousel.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
    track.style.transform = "translate3d(" + target + "px,0,0)";
  }

  function paintSelection() {
    for (var i = 0; i < track.children.length; i++) {
      var el = track.children[i];
      var on = i === state.sel;
      el.classList.toggle("on", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
    }
    centerSelected();
  }

  function bounceStage() {
    stage.classList.remove("pop");
    void stage.offsetWidth;
    stage.classList.add("pop");
  }

  function render(animate) {
    var isFinal = state.step === STEPS.length;
    app.classList.toggle("is-final", isFinal);
    verdict.hidden = !isFinal;
    prompt.hidden = isFinal;

    renderProgress();
    sandwich.innerHTML = renderSandwichArt(isFinal);

    if (!isFinal) {
      promptStep.textContent = "Step " + (state.step + 1) + " of " + STEPS.length;
      promptTitle.textContent = STEPS[state.step].title;
      hintText.textContent = "wheel to browse";
    } else {
      hintText.textContent = "wheel to choose";
    }

    if (isFinal) {
      var v = makeVerdict(state.choices);
      vName.textContent = v.name;
      vName.classList.toggle("long", v.name.length > 38);
      vVerdict.textContent = v.verdict;
      vScore.textContent = v.score.toFixed(1);
      vMeter.style.width = Math.round((v.score / 10) * 100) + "%";
    }

    btnUndo.disabled = state.choices.length === 0;
    renderOptions();
    if (animate) bounceStage();
  }

  /* ──────────────────────────────────────────────────
     Actions
     ────────────────────────────────────────────────── */

  function moveSelection(delta) {
    var len = currentOptions().length;
    var next = state.sel + delta;
    if (next < 0) next = 0;
    if (next > len - 1) next = len - 1;
    if (next !== state.sel) {
      state.sel = next;
      paintSelection();
    }
  }

  function choose(index) {
    var opts = currentOptions();
    if (index == null) index = state.sel;
    if (index < 0 || index >= opts.length) return;

    if (state.step < STEPS.length) {
      state.choices[state.step] = opts[index].id;
      state.choices.length = state.step + 1;
      state.step += 1;
      state.sel = 0;
      render(true);
    } else {
      runAction(opts[index].id);
    }
  }

  function indexOfOption(options, id) {
    for (var i = 0; i < options.length; i++) if (options[i].id === id) return i;
    return 0;
  }

  function undo() {
    if (!state.choices.length) return;
    if (state.step === STEPS.length) {
      var removed = state.choices.pop();
      state.step = STEPS.length - 1;
      state.sel = indexOfOption(STEPS[state.step].options, removed);
    } else {
      var gone = state.choices.pop();
      state.step -= 1;
      state.sel = indexOfOption(STEPS[state.step].options, gone);
    }
    render(true);
  }

  function restart() {
    state.step = 0;
    state.sel = 0;
    state.choices = [];
    render(true);
  }

  function runAction(id) {
    if (id === "again") {
      restart();
    } else if (id === "tweak") {
      var removed = state.choices.pop();
      state.step = STEPS.length - 1;
      state.sel = indexOfOption(STEPS[state.step].options, removed);
      render(true);
    }
  }

  /* ──────────────────────────────────────────────────
     Events
     ────────────────────────────────────────────────── */

  window.addEventListener("scrollUp", function () { moveSelection(-1); });
  window.addEventListener("scrollDown", function () { moveSelection(1); });
  window.addEventListener("sideClick", function () { choose(); });

  track.addEventListener("click", function (e) {
    var card = e.target.closest ? e.target.closest(".opt") : null;
    if (!card) return;
    choose(parseInt(card.getAttribute("data-i"), 10));
  });

  btnUndo.addEventListener("click", undo);
  btnRestart.addEventListener("click", restart);

  window.addEventListener("resize", function () {
    centerSelected();
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { moveSelection(-1); e.preventDefault(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") { moveSelection(1); e.preventDefault(); }
    else if (e.key === "Enter" || e.key === " ") { choose(); e.preventDefault(); }
    else if (e.key === "Backspace" || e.key === "Escape") { undo(); e.preventDefault(); }
    else if (e.key === "r" || e.key === "R") { restart(); e.preventDefault(); }
  });

  window.__stack = {
    getState: function () {
      return { step: state.step, sel: state.sel, choices: state.choices.slice() };
    },
    getOptions: function () {
      return currentOptions().map(function (o) { return { id: o.id, name: o.name }; });
    },
    choose: choose,
    undo: undo,
    restart: restart
  };

  function boot() {
    render(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
