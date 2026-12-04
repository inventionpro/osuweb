window.modeInfo[0] = {
  label: 'OSU!',
  icon: '<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="116" height="116" rx="58" fill="none" stroke-width="12"/><rect x="23" y="23" width="82" height="82" rx="41"/></svg>',
  sound: 'assets/sounds/select-osu.wav'
};

window.gameplayConstants[0] = {
  keybinds: {},
  comboManiaStyle: false,
  gameplayData: {
    comboNum: 0
  }
};

window.modeHandlers[0] = (ctx, osu, time)=>{
  window.gameplayData.preempt ??= osu.AR<5?1200+120*(5-osu.AR):(osu.AR===5?1200:1200-150*(osu.AR-5));
  window.gameplayData.preemptthird ??= window.gameplayData.preempt/3;
  let comboColor = window.gameplayData.comboColor;
  let comboNum = window.gameplayData.comboNum;
  for (let i=window.gameplayData.note; i<osu.objects.length; i++) {
    let obj = osu.objects[i];
    comboNum++;
    if (obj.newCombo) {
      comboNum = 1;
      comboColor = (comboColor+1+obj.comboSkip)%osu.colors.combo.length;
    }

    if (obj.time-time>window.gameplayData.preempt) break;
    if (obj.type==='circle'?obj.time-time<-50:
      obj.type==='slider'?obj.time+obj.extra.duration*obj.extra.slides<time:
      obj.extra.end<time) {
      window.gameplayData.note++;
      window.gameplayData.comboColor = comboColor;
      window.gameplayData.comboNum = comboNum;
      window.gameplayData.combo = 0;
      continue;
    }

    if (obj.type==='spinner') {
      // TODO: Spinner
      ctx.globalAlpha = 1;
    }

    ctx.globalAlpha = obj.time-time<window.gameplayData.preemptthird?1:(1-(obj.time-time-window.gameplayData.preemptthird)/(window.gameplayData.preemptthird*2));

    let radius = window.gameToScreenPixel((54.4 - 4.48 * osu.CS) * 1.00041);
    let w = window.gameToScreenPixel(obj.x, 'w');
    let h = window.gameToScreenPixel(obj.y, 'h');
    let ellipse = ()=>{
      ctx.ellipse(w, h, radius, radius, 0, 0, Math.TAU);
    };

    if (obj.type==='slider') {
      ctx.lineCap = 'round';
      let points = obj.extra.points.map(point=>[window.gameToScreenPixel(point[0], 'w'),window.gameToScreenPixel(point[1], 'h')]);
      switch(obj.extra.type) {
        case 'B': // Bezier
          ctx.strokeStyle = `rgb(${osu.colors.combo[comboColor]})`;
          ctx.lineWidth = (radius-10)*2;
          ctx.beginPath();
          ctx.moveTo(w, h);
          ctx[points.length===3?'bezierCurveTo':'quadraticCurveTo'](...points.flat());
          ctx.stroke();
          ctx.strokeStyle = `rgb(${darkenRGB(osu.colors.combo[comboColor], 0.15)})`;
          ctx.lineWidth = (radius-22)*2;
          ctx.beginPath();
          ctx.moveTo(w, h);
          ctx[points.length===3?'bezierCurveTo':'quadraticCurveTo'](...points.flat());
          ctx.stroke();
          // TODO: ticks and going back
          break;
        case 'C':
          break;
        case 'L':
          ctx.strokeStyle = `rgb(${osu.colors.combo[comboColor]})`;
          ctx.lineWidth = (radius-10)*2;
          ctx.beginPath();
          ctx.moveTo(w, h);
          points.forEach(pt=>ctx.lineTo(...pt));
          ctx.stroke();
          ctx.strokeStyle = `rgb(${darkenRGB(osu.colors.combo[comboColor], 0.15)})`;
          ctx.lineWidth = (radius-22)*2;
          ctx.beginPath();
          ctx.moveTo(w, h);
          points.forEach(pt=>ctx.lineTo(...pt));
          ctx.stroke();
          // TODO: ticks and going back
          break;
        case 'P':
          break;
        // TODO: Other slider types
      }
    }

    radius -= 2.5;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ellipse();
    ctx.stroke();
    radius -= 2.5;
    if (obj.type==='circle') {
      ctx.fillStyle = `rgb(${darkenRGB(osu.colors.combo[comboColor], 0.15)})`;
      ctx.beginPath();
      ellipse();
      ctx.fill();
    }
    radius -= 5;
    ctx.fillStyle = `rgb(${osu.colors.combo[comboColor]})`;
    ctx.beginPath();
    ellipse();
    ctx.fill();
    radius -= 12;
    ctx.fillStyle = `rgb(${darkenRGB(osu.colors.combo[comboColor], 0.5)})`;
    ctx.beginPath();
    ellipse();
    ctx.fill();
    radius -= 12;
    ctx.fillStyle = `rgb(${darkenRGB(osu.colors.combo[comboColor], 0.15)})`;
    ctx.beginPath();
    ellipse();
    ctx.fill();
    ctx.fillStyle = '#fff';
    PFCTX.font = 'bolder 40px Comfortaa, Arial, sans-serif';
    let txtmetric = PFCTX.measureText(comboNum.toString());
    PFCTX.fillText(comboNum.toString(), w-txtmetric.width/2, h+15);

    ctx.globalAlpha = 1;

    radius += 31.5 + Math.max((obj.time-time)/window.gameplayData.preempt, 0)*100;
    ctx.lineWidth = 5;
    ctx.strokeStyle = `rgba(${osu.colors.combo[comboColor]},${1-((obj.time-time)/1000)})`;
    ctx.beginPath();
    ellipse();
    ctx.stroke();
  }
};