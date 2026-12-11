import { expect, test } from "@playwright/test";

test("冷启动首页不请求模型、WASM 或外部字体，且资源量受控", async ({ page }) => {
  const requests: string[] = [];
  let transferredBytes = 0;
  const consoleErrors: string[] = [];

  page.on("request", (request) => requests.push(request.url()));
  page.on("response", async (response) => {
    const length = Number((await response.allHeaders())["content-length"] ?? 0);
    if (Number.isFinite(length)) transferredBytes += length;
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/?demo=1", { waitUntil: "networkidle" });
  await expect(page.getByText("测测你的唐代建筑知识")).toBeVisible();

  expect(requests.filter((url) => /\.(glb|wasm)(\?|$)/i.test(url))).toEqual([]);
  expect(requests.filter((url) => /fonts\.(loli\.net|googleapis\.com|gstatic\.com)/i.test(url))).toEqual([]);
  expect(transferredBytes).toBeLessThanOrEqual(12 * 1024 * 1024);
  expect(consoleErrors).toEqual([]);
});
