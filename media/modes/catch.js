window.modeInfo[2] = {
  label: 'OSU!Catch',
  icon: '<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="116" height="116" rx="58" fill="none" stroke-width="12"/><rect x="47" y="34" width="20" height="20" rx="10"/><rect x="47" y="73" width="20" height="20" rx="10"/><rect x="70" y="53.5" width="20" height="20" rx="10"/></svg>',
  sound: 'assets/sounds/select-catch.wav'
};

window.gameplayConstants[2] = {
  keybinds: {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    Shift: 'dash'
  },
  comboManiaStyle: false,
  gameplayData: {
    x: 0,
    pressed: {},
    dashframes: 4
  }
};

window.modeHandlers[2] = (ctx, osu, time, delta)=>{
  let line = window.gameToScreenPixel(365, 'h');
  let radius = window.gameToScreenPixel(45-4.48*osu.CS); // TODO: Figure sizing for catch

  // Track
  window.gameplayData.dashframes = Math.min(Math.max(
    window.gameplayData.dashframes+(window.gameplayData.pressed.dash||0)*2-1,
  4), 16);
  ctx.fillStyle = '#fff'+window.gameplayData.dashframes.toString(16);
  ctx.fillRect(0, line-3, window.innerWidth, 6);

  // paddle & bumpers
  let paddleWidth = 150; // TODO: paddle width
  // TODO: paddle speed
  let paddleSpeed = (window.gameplayData.pressed.dash?2:1)*window.gameToScreenPixel(0.035)*delta;
  window.gameplayData.x = Math.min(Math.max(
    window.gameplayData.x + paddleSpeed *
    ((window.gameplayData.pressed?.right||0)-(window.gameplayData.pressed?.left||0))*
    delta,
  0), window.gameToScreenPixel(512)-paddleWidth);

  let paddlePad = window.gameToScreenPixel(0, 'w');
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(paddlePad+window.gameplayData.x-32, line-5, 30, 10, 5);
  ctx.roundRect(paddlePad+window.gameplayData.x, line-12.5, paddleWidth, 25, 12.5);
  ctx.roundRect(paddlePad+window.gameplayData.x+paddleWidth+2, line-5, 30, 10, 5);
  ctx.fill();

  // Notes
  let comboColor = window.gameplayData.comboColor;
  for (let i=window.gameplayData.note; i<osu.objects.length; i++) {
    let obj = osu.objects[i];

    if (obj.newCombo) comboColor = (comboColor+1+obj.comboSkip)%osu.colors.combo.length;

    if (obj.time-time>line+radius) break;
    if (obj.time-time<line-window.innerHeight-radius) {
      window.gameplayData.note++;
      window.gameplayData.comboColor = comboColor;
      window.gameplayData.combo = 0;
      continue;
    }

    let x = window.gameToScreenPixel(obj.x, 'w')-radius;
    ctx.fillStyle = `rgb(${osu.colors.combo[comboColor]})`;
    ctx.beginPath();
    ctx.ellipse(x, time-obj.time+line, radius, radius, 0, 0, Math.TAU);
    ctx.fill();

    if (Math.abs(obj.time-time)<10&&x>window.gameplayData.x+paddlePad&&x<window.gameplayData.x+paddlePad+paddleWidth) {
      window.gameplayData.note++;
      window.gameplayData.comboColor = comboColor;
      window.gameplayData.combo += 1;
    }
  }
};

window.modeInputHandlers[2] = (press, key)=>{
  window.gameplayData.pressed[key] = press;
};

window.modeConverters[0][2] = (osu)=>osu;