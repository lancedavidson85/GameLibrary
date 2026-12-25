/* The markup every Star Arcade game shares. */
document.body.insertAdjacentHTML("afterbegin", `
<div class="bg" id="bg"></div>
<div id="fsBar"><button id="fsHome" type="button" aria-label="Back to GameLibrary">📚</button><span><button id="fsFull" type="button" aria-label="Browser full screen">⛶</button><button id="fsMute" type="button" aria-label="Sound on or off">🔊</button></span></div><div id="fsBanner" aria-live="polite"></div>
<div id="top"><a class="lib" id="arcHome" href="../../" aria-label="Back to GameLibrary">📚 Library</a><button id="arcPlayers" class="hide" type="button">👤 Players</button><button id="mute" aria-label="Sound on or off">🔊</button></div>
<main>
<section id="splash" class="card arcade pop">
 <div class="big" id="spIcon" aria-hidden="true">🌟</div>
 <h1 class="shine arc-head" id="spTitle"></h1>
 <p id="spDesc"></p>
 <h2>Who is playing?</h2>
 <div class="chips"><button id="spSolo" data-mode="solo" class="ghost" aria-pressed="true">👤 One player</button><button id="spMulti" data-mode="multi" class="ghost" aria-pressed="false">👫 Multiplayer</button></div>
 <div id="singleSetup">
  <div class="row" style="text-align:left"><div class="field"><label for="spName">Your name</label><input type="text" maxlength="20" id="spName" placeholder="Your first name" autocomplete="off"></div>
  <div class="field"><label for="spAge">Your age</label><input type="number" min="5" max="99" id="spAge" inputmode="numeric" placeholder="5 to 99"></div></div>
  <p class="help">Use the same name when you return to keep your own stars and badges.</p>
 </div>
 <div id="multiSetup" class="hide">
  <p>Take turns on this device, no internet or accounts needed. Add 2 to 4 players.</p>
  <div id="profileRows" aria-label="Players on this device"></div><p class="help" id="profileLimit"></p>
  <div class="row"><div class="field"><label for="addName">New player's name</label><input type="text" id="addName" maxlength="20" placeholder="Name"></div>
  <div class="field"><label for="addAge">Age</label><input type="number" id="addAge" min="5" max="99" inputmode="numeric" placeholder="Age"></div></div>
  <button type="button" id="spAdd" class="ghost">➕ Add player</button>
 </div>
 <h2>Pick your preferences</h2>
 <div class="row"><div class="field"><label for="spTheme">🎨 Theme</label><select id="spTheme" class="setting wide"><option value="">⭐ Classic</option><option value="space">🚀 Space</option><option value="jungle">🌴 Jungle</option><option value="ocean">🌊 Ocean</option></select></div>
 <div class="field" id="spLengthField"><label for="spLength">⭐ Quiz length</label><select id="spLength" class="setting wide"><option value="10">Quick, 10 questions</option><option value="15">Standard, 15 questions</option><option value="25">Deep, 25 questions</option></select></div></div>
 <label class="setting"><input type="checkbox" id="spRead"> 🔈 Read questions aloud automatically</label>
 <label class="setting"><input type="checkbox" id="spMute"> 🔇 Keep sounds and speech off</label>
 <p class="help">Progress and names stay in this browser on this device. This is play and reflection, not a medical or psychological assessment.</p>
 <button id="spGo" class="wide">Play</button>
</section>
<section id="gamePanel" class="card hide"><div class="play-toolbar"><button id="gameExit" class="ghost" type="button">📚 Library</button><button id="gameFullscreen" class="ghost" type="button" aria-label="Toggle fullscreen game">⛶ Full screen</button></div><h1 id="gameTitle"></h1><div class="game-stage" id="gameContent" aria-live="polite"></div></section>
<section id="start" class="card pop">
  <div class="big"><span class="bob">🧠</span><span class="bob" style="animation-delay:.4s">✨</span></div>
  <h1 class="shine">Who Am I?</h1>
  <p id="intro">Answer some quick questions and see your 5 personality traits shine on your very own star!</p>
  <p class="lbl">What’s your name?</p>
  <input type="text" id="name" maxlength="20" placeholder="Type your name" autocomplete="off">
  <p class="lbl">How old are you?</p>
  <div class="chips" id="ages" role="group" aria-label="Age group"></div>
  <p class="lbl">How many questions?</p>
  <div class="chips" id="lens" role="group" aria-label="Quiz length"></div>
  <p class="lbl">Pick a look:</p>
  <div class="chips" id="skins" role="group" aria-label="Colour theme"></div>
  <p class="hint" id="fnote"></p>
  <button id="go" disabled>Let’s go! 🚀</button>
  <p class="hint" id="gonote">Pick your age to start.</p>
</section>
<section id="quiz" class="card hide">
  <p class="count" id="count"></p>
  <div class="bar"><i id="prog"></i></div>
  <div class="mas"><span class="bob">🦉</span><b id="say"></b></div>
  <h2 id="q"></h2>
  <div class="row"><button class="ghost" id="back">⬅️ Back</button><button class="ghost" id="rd">🔈 Read to me</button><button class="ghost" id="auto" aria-pressed="false">🔁 Auto-read</button></div>
  <div class="opts" id="opts"></div>
  <p class="hint" id="keys">Tip: press keys 1 to 5 to answer.</p>
</section>
<section id="result" class="card hide">
  <div id="pet" class="petbox"></div>
  <h1 id="title"></h1>
  <p id="sub"></p>
  <p class="hint" id="rhint"></p>
  <div id="starbox"></div>
  <div class="chips" id="chips"></div>
  <div class="detail" id="detail"></div>
  <div class="detail hide" id="cmp"></div>
  <div class="detail hide" id="trend"></div>
  <details id="grown"><summary>For grown-ups and teachers</summary>
    <ul>
      <li>This quiz is based on the “Big Five” personality model and is for fun and conversation, not a diagnosis.</li>
      <li>Scores can change from day to day, especially for younger children. There are no good or bad results.</li>
      <li>Great follow-up: ask “Does this sound like you? Which bit surprised you?”</li>
      <li>Nothing is sent anywhere. Past results are saved only on this device and can be cleared below.</li>
    </ul>
    <button class="ghost" id="clr">🗑️ Clear saved results</button>
  </details>
  <div class="chips act noprint">
    <button id="cert">🏆 Save certificate</button>
    <button id="share">📋 Copy my result</button>
    <button id="fr">👫 Add another player</button>
    <button id="prt">🖨️ Print</button>
  </div>
  <button id="again" class="noprint" style="margin-top:10px">Play again 🔄</button>
</section>
</main>
`);
