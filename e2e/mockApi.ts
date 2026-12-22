import type { Page } from '@playwright/test';
import { mockPage1Response, mockPage2Response, mockRick } from '../src/test/fixtures';

export async function mockCharacterApi(page: Page) {
  await page.route('**/avatar/**', (route) => route.abort());

  await page.route(/\/api\/character(\?|\/[^/]+$)/u, async (route) => {
    const url = new URL(route.request().url());

    if (/\/api\/character\/[^/]+$/u.test(url.pathname)) {
      if (url.pathname.endsWith('/api/character/1')) {
        await route.fulfill({ json: mockRick });
      } else {
        await route.fulfill({ status: 404, json: { error: 'Character not found' } });
      }
      return;
    }

    const search = url.searchParams.get('name');

    if (search === 'empty') {
      await route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
      return;
    }

    const pageParam = url.searchParams.get('page');
    const body = pageParam === '2' ? mockPage2Response : mockPage1Response;

    await route.fulfill({ json: body });
  });
}
