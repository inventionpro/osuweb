function columnColor(idx, total) {
  if (total<=10) return window.gameplayConstants[3].colors[[
    [],
    ['yellow'],
    ['green','cyan'],
    ['green','special','cyan'],
    ['yellow','orange','pink','purple'],
    ['pink','orange','yellow','green','cyan'],
    ['pink','orange','green','cyan','orange','pink'],
    ['pink','orange','pink','special','pink','orange','pink'],
    ['purple','pink','orange','green','cyan','orange','pink','purple'],
    ['purple','pink','orange','yellow','special','yellow','orange','pink','purple'],
    ['purple','pink','orange','yellow','green','cyan','yellow','orange','pink','purple']
  ][total][idx]];
  if (total%2===1&&idx===Math.floor(total/2)) return window.gameplayConstants[3].colors.special;
  return window.gameplayConstants[3].colors[['yellow','orange','pink','purple','cyan','green'][idx%6]];
}

window.modeInfo[3] = {
  label: 'OSU!Mania',
  icon: '<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="116" height="116" rx="58" fill="none" stroke-width="12"/><rect x="56" y="22" width="16" height="84" rx="8"/><rect x="80" y="42" width="15" height="44" rx="7.5"/><rect x="33" y="42" width="15" height="44" rx="7.5"/></svg>',
  sound: 'assets/sounds/select-mania.wav'
};

window.gameplayConstants[3] = {
  keybinds: {
    '1k': {
      '1': ' '
    },
    '2k': {
      '1': 'f',
      '2': 'j'
    },
    '3k': {
      '1': 'f',
      '2': ' ',
      '3': 'j'
    },
    '4k': {
      '1': 'd',
      '2': 'f',
      '3': 'j',
      '4': 'k'
    },
    '5k': {
      '1': 'd',
      '2': 'f',
      '3': ' ',
      '4': 'j',
      '5': 'k'
    },
    '6k': {
      '1': 's',
      '2': 'd',
      '3': 'f',
      '4': 'j',
      '5': 'k',
      '6': 'l'
    },
    '7k': {
      '1': 's',
      '2': 'd',
      '3': 'f',
      '4': ' ',
      '5': 'j',
      '6': 'k',
      '7': 'l'
    },
    '8k': {
      '1': 'a',
      '2': 's',
      '3': 'd',
      '4': 'f',
      '5': 'j',
      '6': 'k',
      '7': 'l',
      '8': 'ñ'
    }
    // TODO: Handle oob keys ^, add 9k 10k and n+n
  },
  comboManiaStyle: true,
  gameplayData: {},
  trackWidth: 80,
  colors: {
    special: '#a96aff',
    yellow: '#ffc528',
    orange: '#fc6d01',
    pink: '#d5235a',
    purple: '#cb3cec',
    cyan: '#48c6ff',
    green: '#64c05c'
  }
};

window.modeHandlers[3] = (ctx, osu, time, delta)=>{
  let track = window.gameplayConstants[3].trackWidth;
  let left = window.innerWidth/2-Math.ceil(osu.CS/2)*track;

  const columnPos = (idx)=>left+track*idx+(osu.CS%2===1&&idx>Math.floor(osu.CS/2)?track:0);
  const columnWidth = (idx)=>track*(osu.CS%2===1&&idx===Math.floor(osu.CS/2)?2:1);

  // Tracks
  for (let idx=0; idx<osu.CS; idx++) {
    ctx.fillStyle = darkenRGB(columnColor(idx, osu.CS), 0.8)+'cc'; // TODO: darken(3), how much is that? alpha is correct
    ctx.fillRect(columnPos(idx), 0, columnWidth(idx), window.innerHeight);
  }

  // Notes
  for (let i=0; i<osu.objects.length; i++) {
    let obj = osu.objects[i];

    let scrollSpeed = 0.5;
    let top = window.innerHeight-(obj.type==='hold'?obj.extra.end-time:obj.time-time)*scrollSpeed;
    let bottom = window.innerHeight-(obj.time-time)*scrollSpeed;

    let y = Math.min(top, bottom);
    let h = Math.abs(bottom-top);
    if (h===0) {
      y -= 50;
      h += 50;
    }

    if (y>window.innerHeight) continue;
    if (y+h<0) {
      window.gameplayData.combo = 0;
      continue;
    }

    let idx = Math.floor(obj.x*osu.CS/512);
    ctx.fillStyle = columnColor(idx, osu.CS);
    ctx.fillRect(columnPos(idx), y, columnWidth(idx), h);
  }
};

window.modeInputHandlers[3] = (press, key)=>{};