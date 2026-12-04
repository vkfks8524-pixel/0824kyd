# KYD: 사진·파일 관리 도구

https://www.kyd.kr 의 소스입니다. Cloudflare Pages가 `public/`을 제공하며 루트의 같은 파일은 사본입니다.

## 빌드와 검사

```powershell
node scripts/build-site.cjs
node scripts/test-site.cjs
node scripts/verify-live.cjs   # 배포 후 공개 사이트 점검
```

- 한국어 가이드: `scripts/ko-guides.cjs`, 질문: `scripts/ko-faq.cjs`, 도구와 안내 페이지: `scripts/ko-pages.cjs`
- 도구 로직: `assets/ko/core.js`, 화면: `assets/ko/tools.js`, 모양: `assets/ko/ko.css`
- 실험 자료: `assets/evidence/`. `node scripts/fixtures.cjs`로 폴더·중복 시험 자료를 다시 만듭니다.
- 영어판은 2026-12-04에 내렸습니다. 이전 주소는 `_redirects`로 같은 주제의 한국어 페이지에 연결되며, 원본은 Git 기록(커밋 6f81225)에 있습니다.
- 문의 이메일은 운영자가 환경 변수 `KYD_CONTACT_EMAIL`로 설정하고 `node scripts/publish-contact.cjs`로 배포합니다. 변수 없이 빌드하면 이메일이 빠집니다.

## 원칙

- 날짜는 실제로 다시 확인한 글만 바꿉니다.
- 하지 않은 실험, 후기, 전문가 이름을 만들지 않습니다.
- 도구 페이지에는 외부 스크립트와 광고를 넣지 않습니다(`_headers`의 보안 정책).
- 2026-10-07에 내린 글과 도구 주소는 `_worker.js`가 404로 응답합니다.
