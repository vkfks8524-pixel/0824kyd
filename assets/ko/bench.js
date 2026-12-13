// Measurements from the static build, with no network or storage access.
(function () {
  'use strict';
  const bench = document.getElementById('experiment');
  const series = JSON.parse(bench.dataset.series);
  const rows = Array.from(bench.querySelectorAll('li'));
  const val = key => document.getElementById('bench-' + key).value;
  function draw() {
    const cap = Number(val('limit'));
    const bytes = series.map(a => a.find(r => String(r[0]) === val('size') && r[1] === val('format') && String(r[2]) === val('quality'))[3]);
    let within = 0;
    rows.forEach((li, i) => {
      const bar = li.querySelector('progress'), label = li.querySelector('.mark'), over = bytes[i] > cap * 1000;
      bar.max = Math.max(...bytes); bar.value = bytes[i];
      li.querySelector('strong').textContent = (bytes[i] / 1000).toFixed(1) + 'KB';
      label.dataset.over = String(over); label.textContent = over ? '초과' : '이내';
      if (!over) within++;
    });
    document.getElementById('bench-title').textContent = cap + 'KB 안에 몇 장이 들어갈까요?';
    document.getElementById('bench-score').textContent = rows.length + '장 중 ' + within + '장이 ' + cap + 'KB 이하';
  }
  bench.addEventListener('change', draw); draw();
})();
