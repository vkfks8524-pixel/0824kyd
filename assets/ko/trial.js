// Build small example files in memory and use the same comparator as the file picker.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  function samples(folder, files) {
    return files.map(([path, content]) => {
      const bytes = new Blob([content]);
      return { name: path.split('/').pop(), webkitRelativePath: folder + '/' + path,
        size: bytes.size, slice: (from, to) => bytes.slice(from, to) };
    });
  }
  const a = samples('원본', [['2024/여행/a.jpg','AAAA-1'],['2024/여행/b.jpg','BBBB-2'],['2024/가족/c.jpg','CCCC-3'],['2025/d.jpg','DDDD-4'],['2025/e.mp4','EEEE-5'],['2025/f.jpg','FFFF-6']]);
  const b = samples('백업', [['2024/여행/a.jpg','AAAA-1'],['2024/여행/b.jpg','BBBB-X'],['정리전/c.jpg','CCCC-3'],['2025/d.jpg','DDD'],['2025/f.jpg','FFFF-6'],['옛날/z.jpg','ZZZZ-9']]);
  let request = 0;
  async function run(exact) {
    const ticket = ++request;
    const r = await window.KYDCore.compareFolders(a,b,{exact});
    if (ticket !== request) return;
    const labels = {same:exact?'내용 일치':'경로·크기 일치',missing:exact?'백업에 없음':'같은 경로에 없음',different:exact?'내용 다름':'크기 다름',moved:'다른 경로에 같은 내용',unreadable:'확인 불가'};
    const result = $('try-files'); result.replaceChildren();
    for (const f of a) {
      const path = window.KYDCore.relative(f);
      const k = Object.keys(labels).find(key => r[key].some(x => x.path === path));
      const li = document.createElement('li'), strong = document.createElement('strong');
      strong.textContent = labels[k]; li.append(path + ' ', strong); result.append(li);
    }
    result.hidden = false;
    $('try-score').textContent = (exact?'정밀':'빠른') + ' 비교에서 ' + r.same.length + '개 일치. ' + (exact?'b.jpg는 6바이트가 같아도 끝 글자가 2에서 X로 바뀌었습니다. c.jpg는 정리전 폴더에 있고 e.mp4는 없습니다.':'b.jpg와 c.jpg에 주목하세요. 정밀 비교를 실행하면 두 파일의 결과가 바뀝니다.');
  }
  $('try-quick').onclick = () => run(false);
  $('try-exact').onclick = () => run(true);
})();
