'use strict';
const { photos } = require('../assets/evidence/photo-compress-20261124.json');
const series = photos.map(p => p.table.map(([size, , format, quality, bytes]) => [size, format, quality, bytes]));
const options = (values, current) => values.map(([v, label]) => `<option value="${v}"${v === current ? ' selected' : ''}>${label}</option>`).join('');
function experiment() {
  const data = JSON.stringify(series).replaceAll('"', '&quot;');
  return `<section class="bench" id="experiment" data-series="${data}" aria-labelledby="bench-title">
  <p class="bench-kicker">KYD 압축 실험 &nbsp; / &nbsp; 사진 4장 · 실측 96건</p>
  <h2 id="bench-title">500KB 안에 몇 장이 들어갈까요?</h2>
  <p>사진 한 장당 제한입니다. 설정을 바꿔 결과를 비교해 보세요.</p>
  <div class="bench-fields">
    <label>긴 변<select id="bench-size">${options([['orig','원본'],[2048,'2048px'],[1280,'1280px']],2048)}</select></label>
    <label>형식<select id="bench-format">${options([['jpeg','JPG'],['webp','WebP']],'jpeg')}</select></label>
    <label>화질<select id="bench-quality">${options([95,85,75,60].map(q=>[q,q]),85)}</select></label>
    <label>용량 제한<select id="bench-limit">${options([100,200,300,500,1000].map(n=>[n,n+'KB']),500)}</select></label>
  </div>
  <ul class="bench-chart">${photos.map(p => {
    const b = p.table.find(r=>r[0]===2048 && r[2]==='jpeg' && r[3]===85)[4];
    return `<li><span>${p.name}</span><progress max="627337" value="${b}" aria-hidden="true"></progress><strong>${(b/1000).toFixed(1)}KB</strong><span class="mark" data-over="${b>500000}">${b>500000?'초과':'이내'}</span></li>`;
  }).join('')}</ul>
  <div class="bench-end"><strong id="bench-score" role="status">4장 중 2장이 500KB 이하</strong><a href="/guides/photo-size-quality-test/">측정 방법 보기</a></div>
  <p class="bench-note">2026. 11. 24. 측정 · 막대는 가장 큰 결과에 맞춰집니다. 내 사진의 용량은 다를 수 있습니다.</p>
  </section>`;
}
const hero = `<section class="launch"><div class="launch-copy">
  <p class="eyebrow">내 기기에서 처리하는 사진 도구</p>
  <h1>사진을 제출하기 전,<br><em>크기와 용량</em>부터.</h1>
  <p class="lead">여권사진의 픽셀과 파일 형식을 확인하고, 원서에 넣을 사진을 원하는 용량으로 줄이세요. 사진은 서버에 보내지 않습니다.</p>
  <div class="actions"><a class="button" href="/tools/id-photo/">여권·증명사진 확인하기</a><a class="button secondary" href="/tools/photo-compress/">사진 용량 줄이기</a></div>
  <div class="jump"><a href="/tools/photo-location/">위치정보 지우기</a><a href="/tools/folder-compare/">백업 누락 찾기</a><a href="#all-tools">전체 도구 ↓</a></div>
</div>${experiment()}</section>`;

const passportPanel = `<div class="demo-row"><button type="button" class="secondary" id="id-demo">예시 그림으로 연습</button><button type="reset" class="secondary">처음부터</button></div>
<div class="preflight" id="id-readout" hidden aria-live="polite">
 <h2 id="id-input-title">선택한 원본</h2><p id="id-input-size"></p>
 <div id="id-passport-rows"><ul id="id-findings"></ul><p id="id-advice"></p></div>
</div>`;
const measure = `<section class="measure" id="id-measure" hidden><h2>정수리와 턱 사이 재기</h2>
<p>미리보기의 두 선을 움직여 머리카락을 뺀 정수리와 턱 끝에 맞추세요. 처음 위치는 예시입니다. 사진을 이동하거나 확대했다면 다시 맞춰 주세요.</p>
<label for="id-crown">① 정수리 <output id="id-top-val"></output></label><input id="id-crown" type="range" min="0" max="530" value="40">
<label for="id-chin">② 턱 끝 <output id="id-bottom-val"></output></label><input id="id-chin" type="range" min="1" max="531" value="440">
<p id="id-measured" role="status">두 선을 모두 확인하세요.</p><p class="micro">저장될 413×531픽셀 화면에 적용한 수동 측정입니다. 얼굴 인식이나 접수 심사를 하지 않으며 선은 저장되지 않습니다.</p></section>`;
const folderDemo = `<section class="trial" id="folder-trial"><p class="eyebrow">내 폴더를 열지 않고 해 보기</p><h2>원본도 6개, 백업도 6개인데 무엇이 빠졌을까요?</h2>
<p>짧은 문자열로 만든 시험 파일을 실제 폴더 비교 코드에 넣어 보세요. 파일 하나는 마지막 글자만 바꿨고, 다른 하나는 폴더를 옮겼습니다.</p>
<div class="demo-row"><button type="button" id="try-quick" class="secondary">빠른 비교 실행</button><button type="button" id="try-exact">정밀 비교 실행</button></div>
<p role="status" id="try-score"></p><ul id="try-files" hidden></ul>
<a href="/guides/check-missing-backup-files/">두 결과가 다른 이유와 복사 순서</a></section>`;
const notes = {
  'id-photo': `<h2>온라인 여권 재발급 파일을 보낼 때</h2><p>이미 JPG이고 픽셀과 용량이 범위에 들면 원본부터 확인하세요. 같은 사진을 다시 저장하면 세부 무늬가 흐려질 수 있습니다. 가로 395~431픽셀, 세로 507~550픽셀, JPG 또는 JPEG, 500KB 이하가 파일 조건입니다. 413×531픽셀과 300dpi를 권장합니다.</p>
  <p>저장할 때 여권 설정은 최대 500KB를 적용합니다. KYD는 여유 있게 500,000바이트를 기준으로 계산합니다. 500KB로 표시돼도 실제로 500,001바이트라면 줄이도록 안내합니다. 반명함·명함판은 제출처의 별도 안내를 따르세요.</p>
  <p>최근 6개월 내 촬영한 정면 사진인지, 흰 배경에 그림자가 없는지 직접 살펴보세요. 사진을 인위적으로 보정하거나 배경을 합성하면 안 됩니다. <a href="https://www.passport.go.kr/home/kor/contents.do?menuPos=12">외교부 온라인용 사진파일 안내</a>와 <a href="https://www.passport.go.kr/home/kor/contents.do?menuPos=32">여권사진 규격</a>을 2026년 12월 13일 확인했습니다.</p>`,
  'photo-compress': `<h2>사진 크기도 지정된 경우</h2><p>‘413×531픽셀, 500KB 이하’처럼 두 조건이 함께 있으면 <a href="/tools/id-photo/">증명사진 도구</a>에서 최대 용량을 지정하세요. 여기서 목표 KB만 지정하면 압축으로 부족할 때 가로와 세로도 줄어듭니다.</p><p>메일에 보낼 사진은 먼저 2048픽셀에서 화질을 바꿔 보세요. 책상 사진은 화질 85에서 627,337바이트, 75에서 446,166바이트였습니다. 같은 조건에서 흑백 사무실은 이미 152,733바이트여서 500KB를 맞추려고 더 줄일 필요가 없었습니다.</p><p><a href="/#experiment">사진 4장의 결과를 설정별로 비교하기</a></p>`,
  'photo-location': `<h2>사본에 위치가 남았는지 확인하기</h2><p>위치정보를 지운 사본을 새로 선택해 결과를 다시 읽으세요. 좌표를 찾지 못했다면 사진 속 건물 이름, 배송장, 창문에 비친 간판도 확인하세요. 이런 단서는 사진의 그림 자체에 들어 있어 메타데이터를 지워도 그대로 남습니다.</p><p>촬영 시각을 남긴 사본은 날짜순 정리에 유용하지만 언제 그곳에 있었는지 알려 줄 수 있습니다. 공개할 파일에는 시간 정보가 꼭 필요한지 한 번 더 살펴보세요.</p>`,
  'duplicate-finder': `<h2>같은 사진이 두 장이어도 남겨야 할 때</h2><p>컴퓨터의 여행 폴더와 외장하드의 여행 폴더에서 한 장씩 발견했다면 그 두 장은 서로의 백업일 수 있습니다. 먼저 경로를 보고 어느 저장장치에 어떤 사본이 남는지 정하세요. 한쪽에서 지우면 복구할 기회가 사라질 수 있습니다.</p><p>반대로 같은 폴더에서 이름만 바뀐 두 장이 묶였다면 남길 한 장을 열어 보고 <a href="/tools/folder-compare/">별도 백업과 비교</a>한 뒤 정리하세요. ‘절약 가능한 용량’은 남겨 둘 백업까지 포함할 수 있습니다.</p>`,
  'file-copy-check': `<h2>직접 해 보는 1바이트 차이</h2><p>시험용 <a href="/assets/file-copy-lab/reference.svg" download>원본 그림</a>과 <a href="/assets/file-copy-lab/metadata-change.svg" download>기록만 바꾼 그림</a>을 저장해 위에서 비교하세요. 두 그림의 색과 크기는 같고, 내부 기록의 A만 B로 바꿨습니다. ‘내용이 다릅니다’가 나오는 이유입니다.</p><p>이번엔 두 번째 파일을 <a href="/assets/file-copy-lab/identical-copy.svg" download>이름만 바꾼 복사본</a>으로 교체하세요. 이름이 달라도 내용은 같습니다. 망가진 파일도 그대로 복사할 수 있으므로 마지막에는 꼭 열어 보세요.</p>`,
  'storage-planner': `<h2>이미 쓰는 드라이브라면</h2><p>예시의 247.5GB는 백업 한 벌을 빈 곳에 새로 놓을 때 확보할 공간입니다. 같은 드라이브에 원본 120GB의 사본이 이미 있고 그 위에 갱신한다면, 남은 200GB만 비교하면 기존 사본을 두 번 계산하게 됩니다.</p><p>기존 사본을 전부 재사용할 수 있다면 247.5에서 120을 빼고 약 127.5GB의 추가 공간부터 검토하세요. 새 사본을 다 만들 때까지 이전 것을 유지하는 프로그램은 두 벌이 동시에 들어갈 여유가 필요합니다.</p>`,
  'photo-backup-check': `<h2>한 장으로 복구를 연습하는 법</h2><ol><li>최근 사진 한 장과 오래된 동영상 하나를 정하고 파일 이름과 위치를 적어 둡니다.</li><li>백업에서 두 파일을 새 빈 폴더로 꺼냅니다. 원래 폴더에 덮어쓰지 마세요.</li><li>사진을 확대하고 동영상의 처음과 끝을 재생합니다. 원본을 그대로 복사한 경우 <a href="/tools/file-copy-check/">두 파일 비교</a>로 내용도 대조하세요.</li></ol><p>한 장을 열 수 있었다는 사실은 전체 보관함의 상태까지 알려 주지 않습니다. <a href="/tools/folder-compare/">폴더 단위로 빠진 항목</a>도 확인하세요.</p>`
};
function enrich(t) {
  if (t.slug === 'id-photo') {
    t.name = '여권사진 규격 확인·증명사진 크기 맞추기';
    t.title = '여권사진 규격 확인과 크기 맞추기 | 413×531픽셀·500KB';
    t.short = '원본의 형식·픽셀·용량을 확인하고, 정수리부터 턱까지 길이를 직접 재 보세요.';
    t.description = '온라인 여권 재발급용 JPG의 픽셀과 500KB 제한을 확인하고, 머리 길이를 재며 413×531픽셀로 자릅니다. 사진은 기기에 남습니다.';
    t.ui = t.ui.replace('</div><div class="fields">','</div>'+passportPanel+'<div class="fields">')
      .replace('비워 두면 화질 우선','여권은 최대 500KB')
      .replace('여권 머리 길이 안내선 보기 (저장되지 않음)','정수리와 턱 측정선 보기')
      .replace('<canvas id="id-view"', '<div class="ruler-pair"><canvas id="id-view"')
      .replace('</canvas>', '</canvas>'+measure+'</div>');
    t.body = t.body.replace(/<h2>안내선 맞추는 법[\s\S]*?<h2>크기 기준/, '<h2>두 선을 어디에 맞추나요?</h2><p>위쪽 선은 머리카락을 제외한 정수리, 아래쪽 선은 턱 끝입니다. 두 선 사이가 400픽셀이면 인화 높이 45mm 기준으로 약 33.9mm입니다. <a href="/guides/passport-photo-file/#math">머리 길이 환산식 보기</a></p><h2>크기 기준');
  }
  if (t.slug === 'folder-compare') t.ui += folderDemo;
  if (t.slug === 'photo-compress') t.ui = t.ui.replace('HEIC는 사파리에서만 열립니다.', 'HEIC 지원 여부는 기기와 브라우저에 따라 다릅니다.');
  t.body = (notes[t.slug] || '') + t.body;
}
module.exports = { hero, enrich };
