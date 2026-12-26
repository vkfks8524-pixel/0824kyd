/* Compare two actual encodings of one image at the same byte ceiling. */
(function (root) {
  'use strict';
  const C = typeof module === 'object' ? require('./core.js') : root.KYDCore;
  async function candidates(size, limit, makeEncoder, active = () => true) {
    let first;
    // Each canvas is painted from the original. Never recompress a candidate.
    for (let i = 0; i < 32 && active(); i++) {
      const encode = makeEncoder(size);
      const best = await C.searchQuality(encode, limit, first ? 0.85 : 0.4);
      if (best) {
        const item = { ...best, ...size };
        if (first) return [first, item];
        if (best.quality >= 0.85) return [item];
        // Binary search may have stopped just shy of exactly 85.
        const boundary = await encode(0.85);
        if (boundary.size <= limit) return [{ blob: boundary, quality: 0.85, ...size }];
        first = item;
      }
      if (size.w === 1 && size.h === 1) break;
      size = C.fitWithin(size.w, size.h, Math.max(1, Math.floor(Math.max(size.w, size.h) * 0.85)));
    }
    return first ? [first] : [];
  }
  function region(w, h, x, y, zoom = false) {
    const side = Math.max(1, Math.floor(Math.min(192, w, h) / (zoom ? 2 : 1)));
    return { x: Math.round((w - side) * x / 100), y: Math.round((h - side) * y / 100), side };
  }
  if (typeof module === 'object') { module.exports = { candidates, region }; return; }
  const $ = id => document.getElementById(id);
  function sample() {
    const canvas = document.createElement('canvas');
    canvas.width = 1600; canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    // Reproducible line, texture, colour and small type targets, no external image.
    const colors = ['#fcda83', '#186656', '#f6f0dc', '#df654b', '#16344a'];
    let seed = 411;
    for (let y = 0; y < 1000; y += 200) for (let x = 0; x < 1600; x += 320) {
      const k = (y / 200 + x / 320) % 5;
      ctx.fillStyle = colors[k]; ctx.fillRect(x, y, 320, 200);
      ctx.fillStyle = colors[(k + 1) % 5];
      ctx.beginPath(); ctx.arc(x + 65, y + 100, 56, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = '#fbfaf3'; ctx.fillRect(x + 64, y + 12, 192, 176);
      ctx.fillStyle = '#102e30'; ctx.textAlign = 'center';
      ctx.font = 'bold 32px sans-serif'; ctx.fillText('KYD  086', x + 160, y + 53);
      for (let j = 0; j < 3; j++) {
        ctx.font = (16 - j * 3) + 'px sans-serif';
        ctx.fillText('86  68  638  /  0123456789', x + 160, y + 78 + j * 20);
        for (let z = 0; z < 50; z += 2 * (j + 1)) ctx.fillRect(x + 78 + j * 57 + z, y + 132, j + 1, 38);
      }
    }
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const grain = (seed >>> 27) - 16;
      for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
  }
  let previews = [];
  function clear() {
    for (const p of previews) p.bmp.close();
    previews = [];
    $('pair-options').replaceChildren();
    $('pair-output').hidden = true;
  }
  function draw() {
    if (!previews.length) return;
    const zoom = $('pair-zoom').checked, {w,h} = previews[0];
    const r = region(w, h, $('pair-x').value, $('pair-y').value, zoom);
    $('pair-x').disabled = w === r.side;
    $('pair-y').disabled = h === r.side;
    $('pair-controls').hidden = $('pair-x').disabled && $('pair-y').disabled;
    $('pair-scale').hidden = w < 2 || h < 2;
    $('pair-source').textContent = previews[0].label + ' · 원본 기준 한 변 ' + r.side + '픽셀을 표시합니다.';
    for (const { bmp, view, w, h } of previews) {
      const ctx = view.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bmp, r.x * bmp.width / w, r.y * bmp.height / h,
        r.side * bmp.width / w, r.side * bmp.height / h, 0, 0, view.width, view.height);
    }
  }
  for (const id of ['pair-x', 'pair-y', 'pair-zoom']) $(id).addEventListener('input', draw);
  function show(items, original, title, limit, save) {
    const { w, h } = original;
    const count = items.length;
    const label = title + ' · ' + w + '×' + h + '픽셀 · ' + limit.toLocaleString('ko-KR') + '바이트 이하';
    $('pair-x').value = $('pair-y').value = '50';
    $('pair-zoom').checked = w > 1 && h > 1;
    items.forEach(({ bmp, blob, quality }, i) => {
      const card = document.createElement('article'), heading = document.createElement('h3');
      heading.textContent = count === 1 ? '압축 결과' : i ? '화질 우선' : '해상도 우선';
      const view = document.createElement('canvas');
      view.width = view.height = 384;
      view.setAttribute('aria-label', heading.textContent + ' 확대 영역');
      const meta = document.createElement('p');
      meta.textContent = bmp.width + '×' + bmp.height + ' · 화질 ' + Number((quality * 100).toFixed(1));
      const bytes = document.createElement('strong');
      bytes.textContent = blob.size.toLocaleString('ko-KR') + '바이트';
      const a = save(blob, i, count === 1 ? '결과 저장' : heading.textContent + ' 저장');
      a.className = 'button secondary';
      card.append(heading, view, meta, bytes, a);
      $('pair-options').append(card);
      previews.push({ bmp, view, w, h, label });
    });
    $('pair-advice').textContent = count > 1 ? '두 화면의 위치를 함께 움직여 작은 글자와 경계선을 확인하세요. 저장하면 전체 이미지가 내려받아집니다.'
      : items[0].quality >= 0.85 ? '같은 해상도에서 화질 85 이상으로도 제한을 충족해 한 장만 표시합니다. 차이를 보려면 목표 용량을 낮춰 보세요.'
      : '이 조건에서는 해상도 우선 결과만 만들 수 있습니다.';
    $('pair-output').hidden = false;
    draw();
    $('pair-heading').focus();
  }
  root.KYDPair = { sample, candidates, show, clear };
})(typeof globalThis !== 'undefined' ? globalThis : this);
