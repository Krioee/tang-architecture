import { expect, test } from "@playwright/test";

test("核心答辩路径、3D、AI 与演示重置可用", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chrome-1440x900", "完整链路只需执行一次");
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("status of 504")) {
      consoleErrors.push(message.text());
    }
  });

  for (const route of ["/", "/minju", "/guanshi", "/zhaidi", "/yuanlin", "/research", "/palace/hanyuandian"]) {
    await page.goto(`${route}?demo=1`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).not.toBeEmpty();
  }

  const modelRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".glb")) modelRequests.push(request.url());
  });
  await page.goto("/guanshi?demo=1", { waitUntil: "networkidle" });
  const modelStartedAt = Date.now();
  const dougongResponse = page.waitForResponse((response) => response.url().includes("/models/dougong.glb"));
  await page.getByLabel("点击查看层叠斗拱详情").click();
  await dougongResponse;
  await expect(page.getByText("正在加载3D模型...")).toBeHidden({ timeout: 3_000 });
  expect(Date.now() - modelStartedAt).toBeLessThanOrEqual(3_000);
  expect(modelRequests).toHaveLength(1);
  expect(modelRequests[0]).toContain("/models/dougong.glb");
  await page.waitForTimeout(15_500);
  await expect(page.getByText("模型加载时间较长")).toBeHidden();
  await expect(page.getByText("模型加载失败")).toBeHidden();
  await page.getByLabel("关闭对话框").click();

  await page.route("**/api/ai/chat", async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ content: "这是测试拦截的真实回复占位。" }) });
  });
  await page.getByTitle("与乐天对话").click();
  await page.getByPlaceholder("请输入你的问题...").fill("请介绍斗拱");
  await page.getByLabel("发送问题").click();
  await expect(page.getByText("这是测试拦截的真实回复占位。")).toBeVisible();

  await page.unroute("**/api/ai/chat");
  await page.route("**/api/ai/chat", async (route) => {
    await route.fulfill({ status: 504, contentType: "application/json", body: JSON.stringify({ error: { code: "UPSTREAM_TIMEOUT", message: "超时" } }) });
  });
  await page.getByPlaceholder("请输入你的问题...").fill("再次介绍斗拱");
  await page.getByLabel("发送问题").click();
  await expect(page.getByText("模型响应超时")).toBeVisible();
  await expect(page.getByText("原问题：再次介绍斗拱")).toBeVisible();
  await page.getByLabel("关闭 AI 问答").click();

  await page.evaluate(() => {
    localStorage.setItem("tang_dynasty_favorites", "[]");
    localStorage.setItem("unrelated-key", "keep");
  });
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "重置演示状态" }).click();
  await page.waitForURL("**/?demo=1");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("tang_dynasty_favorites") ?? "null")?.data)).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("unrelated-key"))).toBe("keep");

  expect(consoleErrors).toEqual([]);
});
