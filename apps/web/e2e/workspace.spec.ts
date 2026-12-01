import { test, expect } from '@playwright/test';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';

let root: string;
let project: string;
let modules: string;

test.beforeAll(async () => {
  root = await fs.realpath(
    await fs.mkdtemp(path.join(os.tmpdir(), 'nodesweep-ui-')),
  );
  project = path.join(root, 'little-project');
  modules = path.join(project, 'node_modules');
  await fs.mkdir(path.join(modules, 'example'), { recursive: true });
  await fs.writeFile(
    path.join(project, 'package.json'),
    JSON.stringify({
      name: 'little-project',
      dependencies: { example: '^1.0.0' },
    }),
  );
  await fs.writeFile(path.join(project, 'index.js'), "require('example');");
  await fs.writeFile(
    path.join(modules, 'example', 'package.json'),
    '{"name":"example","version":"1.2.3"}',
  );
  await fs.writeFile(
    path.join(modules, 'example', 'index.js'),
    "module.exports = 'hello';",
  );
});
test.afterAll(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

test('discover → scan → analyze → preview → confirm → clean → rescan', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/workspace');
  await expect(
    page.getByRole('heading', { name: 'Your projects, by size.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Discover projects' }).click();
  await page.getByLabel('Folder path').fill(root);
  await page
    .getByRole('button', { name: 'Find projects', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('1 project found');
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  const row = page.getByRole('row').filter({ hasText: 'little-project' });
  await page.getByRole('button', { name: 'Inspect little-project' }).click();
  await page.getByRole('button', { name: 'Scan project', exact: true }).click();
  await expect(row).toContainText('1 package');
  const details = page.getByRole('complementary', { name: 'Project details' });
  await expect(details).toContainText('example');
  await page.getByRole('button', { name: 'Analyze little-project' }).click();
  await expect(page.getByRole('dialog')).toContainText('example');
  await expect(page.getByRole('dialog')).toContainText('1.2.3');
  await page.keyboard.press('Escape');
  await page
    .getByRole('checkbox', { name: 'Select little-project', exact: true })
    .check();
  await page.getByRole('button', { name: 'Review cleanup (1)' }).click();
  await page.getByRole('button', { name: 'Preview cleanup' }).click();
  await expect(page.getByRole('dialog')).toContainText('completed');
  await expect(page.getByRole('dialog')).toContainText(modules);
  await fs.access(modules);
  const deletion = page.getByRole('button', {
    name: 'Delete 1 folder',
    exact: true,
  });
  await expect(deletion).toBeDisabled();
  await page
    .getByRole('checkbox', { name: 'I reviewed these folders' })
    .check();
  await deletion.click();
  await expect(page.getByRole('status')).toContainText('Cleanup complete');
  await expect(fs.access(modules)).rejects.toThrow();
  await fs.access(path.join(project, 'index.js'));
  await page
    .getByRole('button', { name: 'Close', exact: true })
    .first()
    .click();
  await page.getByRole('button', { name: 'Inspect little-project' }).click();
  await page.getByRole('button', { name: 'Scan project', exact: true }).click();
  await expect(row).toContainText('0 B');
  await page.getByRole('link', { name: 'Activity', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Dependency cleanup' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('filters, sorts, and inspects projects on a small screen', async ({
  page,
}) => {
  const second = path.join(root, 'tiny-project');
  await fs.mkdir(second, { recursive: true });
  await fs.writeFile(
    path.join(second, 'package.json'),
    '{"name":"tiny-project"}',
  );
  const added = await page.request.post('/backend/projects', {
    data: { name: 'tiny-project', path: second },
  });
  expect(added.ok()).toBe(true);
  await page.goto('/workspace');
  await page.getByRole('button', { name: 'Inspect tiny-project' }).click();
  const details = page.getByRole('complementary', { name: 'Project details' });
  await expect(
    details.getByRole('heading', { name: 'tiny-project', exact: true }),
  ).toBeVisible();
  await expect(
    details.getByRole('button', { name: 'Review cleanup', exact: true }),
  ).toBeDisabled();
  await page.getByLabel('Sort projects').selectOption('name');
  await expect(page.getByRole('row').nth(1)).toContainText('little-project');
  await page.getByLabel('Search projects').fill('tiny');
  await expect(
    page.getByRole('button', { name: 'Inspect little-project' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Inspect tiny-project' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    details.getByRole('heading', { name: 'tiny-project', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByLabel('Search projects').fill('does-not-exist');
  await expect(
    page.getByRole('heading', { name: 'No matching projects' }),
  ).toBeVisible();
});

test('handles offline API and fits a small screen', async ({ page }) => {
  await page.route('**/backend/**', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'text/html',
      body: '<h1>Bad gateway</h1>',
    }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/workspace');
  await expect(
    page.getByRole('alert').filter({ hasText: 'API is unavailable' }),
  ).toContainText('API is unavailable');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('landing and read-only demo work without any API calls', async ({
  page,
}) => {
  const calls: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/backend/')) calls.push(request.url());
  });
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      name: 'Projects move on. Dependencies stay.',
    }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'Explore the demo', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Try a lighter workspace.' }),
  ).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'Select atlas-dashboard', exact: true })
    .check();
  const pagination = page.getByRole('navigation', {
    name: 'Projects pagination',
  });
  await pagination.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(pagination).toContainText('Page 2 of 2');
  await page
    .getByRole('checkbox', { name: 'Select weather-station', exact: true })
    .check();
  await page.getByRole('button', { name: 'Review cleanup (2)' }).click();
  await expect(page.getByRole('dialog')).toContainText(
    '/Developer/atlas-dashboard/node_modules',
  );
  await expect(page.getByRole('dialog')).toContainText(
    '/Developer/weather-station/node_modules',
  );
  await expect(page.getByRole('button', { name: /Delete/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Close preview' }).click();
  await page.getByLabel('Search projects').fill('nodesweep');
  await expect(pagination).toContainText('Page 1 of 1');
  await expect(
    page.getByRole('button', { name: 'Inspect nodesweep' }),
  ).toBeVisible();
  expect(calls).toEqual([]);
});

test('real project pagination resets on search and activity stays paginated', async ({
  page,
}) => {
  for (let i = 0; i < 12; i++) {
    const result = await page.request.post('/backend/projects', {
      data: {
        name: `pagination-${String(i).padStart(2, '0')}`,
        path: `/fixture/pagination-${i}`,
      },
    });
    expect(result.ok()).toBe(true);
  }
  await page.goto('/workspace');
  await page.getByLabel('Sort projects').selectOption('name');
  const pagination = page.getByRole('navigation', {
    name: 'Projects pagination',
  });
  await expect(pagination).toContainText('Page 1 of 2');
  await pagination.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(pagination).toContainText('Page 2 of 2');
  await page.getByLabel('Search projects').fill('pagination-11');
  await expect(pagination).toContainText('Page 1 of 1');
  await expect(
    page.getByRole('button', { name: 'Inspect pagination-11' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Activity', exact: true }).click();
  await expect(
    page.getByRole('navigation', { name: 'Jobs pagination' }),
  ).toBeVisible();
});
