# 가정 학습 안내장 생성기

100일 바이브코딩 Day 63 · 카테고리: 행정 · 초등 3~6학년 담임교사를 위한 단일 HTML 웹앱

## 소개

과목, 학습 내용, 제출 기한, 준비물, 전달사항을 입력하면 AI(Gemini)가 학부모에게 보낼
정중한 가정 학습 안내 문구를 자동으로 만들어 줍니다. AI 키가 없거나 호출에 실패해도
사전 정의된 기본 템플릿으로 항상 안내장을 생성할 수 있습니다.

## 주요 기능

- 안내장 입력 폼 (과목 / 학습 내용 / 제출 기한 / 준비물 / 전달사항 / 학년-반 / 담임명)
- Gemini API로 학부모용 안내 문구 자동 생성 (실패 시 기본 템플릿 자동 대체)
- 인쇄용 미리보기 (`인쇄하기` 버튼, 인쇄 시 버튼 등 UI 요소는 자동으로 숨김)
- 텍스트 복사 (클립보드)
- 최근 생성한 안내장 히스토리 저장/조회/삭제 (localStorage)
- 히스토리 JSON 내보내기 / 가져오기 (백업)

## 데이터 보관 원칙

- 학생/학급 정보는 오직 브라우저의 **localStorage**에만 저장되며, 서버로 전송되지 않습니다.
- 학생 사진 업로드 기능은 제공하지 않습니다.
- Gemini API 키도 사용자가 직접 입력하여 localStorage에만 저장됩니다.

## 로컬 실행 방법

빌드 도구 없이 정적 파일이므로 아무 정적 서버로 열면 됩니다.

```bash
npx http-server -p 8080
# 브라우저에서 http://127.0.0.1:8080 접속
```

## Gemini API 키 설정 방법

1. 앱 상단바의 **"API 키 설정"** 버튼 클릭
2. [Google AI Studio](https://aistudio.google.com/apikey)에서 발급받은 API 키 입력 후 저장
3. 키를 입력하지 않아도 "기본 템플릿으로 생성" 버튼으로 항상 안내장을 만들 수 있습니다.

## 테스트 실행 방법

```bash
npm i
npx playwright test
```

`playwright.config.js`가 `npx http-server`로 로컬 서버를 자동 구동한 뒤 테스트를 실행합니다.

## 폴더 구조

```
index.html            # 단일 페이지 웹앱 (HTML/CSS/JS)
tests/app.spec.js      # Playwright 테스트
playwright.config.js
package.json
docs/plans/            # 설계·UI 명세 문서
```
