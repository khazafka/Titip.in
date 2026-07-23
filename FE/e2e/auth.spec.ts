import { expect, test } from "@playwright/test";

test("registers, loads the triggered profile, logs out, protects the dashboard, and logs in again", async ({
  page,
}) => {
  const unique = Date.now().toString(36);
  const displayName = `Pengguna E2E ${unique}`;
  const email = `e2e-${unique}@example.com`;
  const password = `Browser-P0-${unique}-safe`;

  await page.goto("/register");
  await page.getByLabel("Nama tampilan").fill(displayName);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi", { exact: true }).fill(password);
  await page.getByLabel("Konfirmasi kata sandi").fill(password);
  await page.getByRole("button", { name: "Buat akun" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: `Halo, ${displayName}` }),
  ).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login\?logout=success$/);

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=\/dashboard$/);

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: `Halo, ${displayName}` }),
  ).toBeVisible();
});
