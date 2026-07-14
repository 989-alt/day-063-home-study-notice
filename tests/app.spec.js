// @ts-check
const { test, expect } = require('@playwright/test');

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

async function primePage(page) {
  await page.addInitScript(() => {
    window.localStorage.clear();
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
}

async function fillMinimalForm(page) {
  await page.getByTestId('subject-select').selectOption('수학');
  await page.getByTestId('content-input').fill('3단원 분수의 덧셈과 뺄셈 문제집 12~15쪽');
  await page.getByTestId('due-date-input').fill('2026-07-20');
}

test.describe('가정 학습 안내장 생성기', () => {

  test('필수값(학습 내용) 없이 생성 시도하면 경고 문구가 보이고 미리보기는 생성되지 않는다', async ({ page }) => {
    await primePage(page);
    await page.getByTestId('generate-fallback-btn').click();
    await expect(page.getByTestId('required-hint')).toBeVisible();
    await expect(page.getByTestId('preview-card')).not.toBeVisible();
  });

  test('기본 템플릿으로 안내장을 생성하면 미리보기 카드에 입력값이 반영된다', async ({ page }) => {
    await primePage(page);
    await fillMinimalForm(page);
    await page.getByTestId('generate-fallback-btn').click();

    await expect(page.getByTestId('preview-card')).toBeVisible();
    await expect(page.getByTestId('preview-empty')).not.toBeVisible();
    await expect(page.getByTestId('source-badge')).toHaveText('기본 템플릿');
    await expect(page.getByTestId('preview-subject')).toHaveText('수학');
    await expect(page.getByTestId('preview-content')).toContainText('분수의 덧셈');
    await expect(page.getByTestId('preview-body-text')).not.toBeEmpty();
  });

  test('window.__triggerFallback 헬퍼로 API 호출 없이 결과를 렌더링할 수 있다', async ({ page }) => {
    await primePage(page);
    await fillMinimalForm(page);
    await page.evaluate(() => window.__triggerFallback());

    await expect(page.getByTestId('preview-card')).toBeVisible();
    const state = await page.evaluate(() => window.__getState());
    expect(state.currentNotice).not.toBeNull();
    expect(state.currentNotice.source).toBe('fallback');
  });

  test('API 키가 없는 상태로 AI 생성을 누르면 폴백 배너가 표시되고 안내장은 정상 생성된다', async ({ page }) => {
    await primePage(page);
    await fillMinimalForm(page);
    await page.getByTestId('generate-ai-btn').click();

    await expect(page.getByTestId('fallback-banner')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('preview-card')).toBeVisible();
    await expect(page.getByTestId('source-badge')).toHaveText('기본 템플릿');
  });

  test('텍스트 복사 버튼을 클릭하면 버튼 텍스트가 "복사됨!"으로 바뀐다', async ({ page }) => {
    await primePage(page);
    await fillMinimalForm(page);
    await page.getByTestId('generate-fallback-btn').click();
    await page.getByTestId('copy-btn').click();
    await expect(page.getByTestId('copy-btn')).toHaveText('복사됨!');
  });

  test('히스토리에 저장하면 히스토리 목록에 항목이 추가된다', async ({ page }) => {
    await primePage(page);
    await fillMinimalForm(page);
    await page.getByTestId('generate-fallback-btn').click();
    await page.getByTestId('save-history-btn').click();

    await page.getByTestId('open-history-btn').click();
    await expect(page.getByTestId('history-list')).toContainText('수학');
    await expect(page.getByTestId('history-empty')).not.toBeVisible();
  });

  test('히스토리 항목을 삭제하면 목록에서 제거된다', async ({ page }) => {
    await primePage(page);
    await page.evaluate(() => window.__addHistoryItem({ subject: '과학', content: '식물 관찰 일지 쓰기' }));

    await page.getByTestId('open-history-btn').click();
    const state = await page.evaluate(() => window.__getState());
    const id = state.history[0].id;

    await expect(page.getByTestId(`history-item-${id}`)).toBeVisible();
    await page.getByTestId(`delete-history-${id}`).click();
    await expect(page.getByTestId(`history-item-${id}`)).not.toBeVisible();
    await expect(page.getByTestId('history-empty')).toBeVisible();
  });

  test('히스토리는 localStorage에 저장되어 새 페이지에서도 유지된다', async ({ page, context }) => {
    await primePage(page);
    await page.evaluate(() => window.__addHistoryItem({ subject: '영어', content: '알파벳 쓰기 연습' }));

    const newPage = await context.newPage();
    await newPage.goto('/');
    await newPage.waitForLoadState('networkidle');

    await newPage.getByTestId('open-history-btn').click();
    await expect(newPage.getByTestId('history-list')).toContainText('영어');
  });

});
