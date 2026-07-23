import { expect, test, type Page } from "@playwright/test";

test.setTimeout(90_000);

function dateTimeLocal(millisecondsFromNow: number) {
  const date = new Date(Date.now() + millisecondsFromNow);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 16);
}

async function register(
  page: Page,
  displayName: string,
  email: string,
  password: string,
) {
  await page.goto("/register");
  await page.getByLabel("Nama tampilan").fill(displayName);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi", { exact: true }).fill(password);
  await page.getByLabel("Konfirmasi kata sandi").fill(password);
  await page.getByRole("button", { name: "Buat akun" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("completes the authorized core titip workflow on responsive pages", async ({
  browser,
}) => {
  const unique = Date.now().toString(36);
  const password = `Browser-P3-${unique}-safe`;
  const destination = `Kantin E2E ${unique}`;
  const buyerContext = await browser.newContext();
  const requesterContext = await browser.newContext();
  const buyer = await buyerContext.newPage();
  const requester = await requesterContext.newPage();

  try {
    await register(
      buyer,
      `Buyer E2E ${unique}`,
      `buyer-${unique}@example.com`,
      password,
    );

    await buyer.getByRole("link", { name: "Buat sesi titip" }).click();
    await expect(buyer).toHaveURL(/\/sessions\/new$/);
    await buyer.getByLabel("Tujuan pembelian").fill(destination);
    await buyer
      .getByLabel("Batas pesanan")
      .fill(dateTimeLocal(3_600_000));
    await buyer.getByLabel("Penyedia pembayaran").fill("BCA");
    await buyer.getByLabel("Nomor rekening").fill("1234567890");
    await buyer
      .getByLabel("Nama pemilik rekening")
      .fill(`Buyer E2E ${unique}`);
    await buyer.getByRole("button", { name: "Buat sesi titip" }).click();
    await expect(buyer).toHaveURL(/\/sessions\/[0-9a-f-]+\?created=1$/);
    await expect(
      buyer.getByText(/sesi berhasil dibuat/i),
    ).toBeVisible();
    const sessionUrl = new URL(buyer.url());
    const sessionPath = sessionUrl.pathname;

    await register(
      requester,
      `Requester E2E ${unique}`,
      `requester-${unique}@example.com`,
      password,
    );
    await expect(
      requester.getByRole("heading", { name: destination }),
    ).toBeVisible();
    await requester
      .getByRole("heading", { name: destination })
      .locator("..")
      .getByRole("link", { name: "Buka sesi" })
      .click();
    await requester.getByRole("link", { name: "Titip pesanan" }).click();

    await requester.getByLabel("Nama item").fill("Nasi ayam");
    await requester.getByLabel("Jumlah").fill("1");
    await requester
      .getByLabel("Perkiraan harga satuan")
      .fill("15000");
    await requester.getByRole("button", { name: "Tambah item" }).click();
    await requester.getByLabel("Nama item").nth(1).fill("Jus alpukat");
    await requester.getByLabel("Jumlah").nth(1).fill("2");
    await requester.getByRole("button", { name: "Kirim pesanan" }).click();
    await expect(requester).toHaveURL(
      new RegExp(`${sessionPath.replaceAll("/", "\\/")}\\?order=saved$`),
    );
    await expect(
      requester.getByText("Pesanan berhasil disimpan."),
    ).toBeVisible();

    await requester
      .getByRole("link", { name: "Edit pesanan saya" })
      .click();
    await requester.getByLabel("Catatan (opsional)").first().fill(
      "Sambal terpisah",
    );
    await requester
      .getByRole("button", { name: "Perbarui pesanan" })
      .click();
    await expect(
      requester.getByText("Pesanan berhasil disimpan."),
    ).toBeVisible();

    await buyer.goto(`${sessionPath}/manage`);
    await expect(
      buyer.getByRole("heading", { name: new RegExp(destination) }),
    ).toBeVisible();
    await buyer.getByRole("button", { name: "Tutup pesanan" }).click();
    await expect(buyer.getByText("Status saat ini: Ditutup")).toBeVisible();
    await buyer.getByRole("button", { name: "Mulai belanja" }).click();
    await expect(
      buyer.getByText("Status saat ini: Sedang belanja"),
    ).toBeVisible();

    const riceItem = buyer
      .locator(".managed-item")
      .filter({ hasText: "Nasi ayam" });
    await riceItem.getByLabel("Hasil pembelian").selectOption("PURCHASED");
    await riceItem.getByLabel("Harga akhir per item").fill("18000");
    await riceItem.getByRole("button", { name: "Simpan hasil" }).click();

    const juiceItem = buyer
      .locator(".managed-item")
      .filter({ hasText: "Jus alpukat" });
    await juiceItem
      .getByLabel("Hasil pembelian")
      .selectOption("UNAVAILABLE");
    await juiceItem.getByRole("button", { name: "Simpan hasil" }).click();

    const refreshedRice = buyer
      .locator(".managed-item")
      .filter({ hasText: "Nasi ayam" });
    await refreshedRice
      .getByLabel("Hasil pembelian")
      .selectOption("DELIVERED");
    await refreshedRice
      .getByRole("button", { name: "Simpan hasil" })
      .click();

    await buyer.getByRole("button", { name: "Selesaikan sesi" }).click();
    await expect(buyer.getByText("Status saat ini: Selesai")).toBeVisible();

    await requester.goto(sessionPath);
    await expect(requester.getByText("Diserahkan").first()).toBeVisible();
    await expect(
      requester.getByText(/Rp\s*18\.000/).first(),
    ).toBeVisible();

    for (const viewport of [
      { width: 320, height: 900 },
      { width: 768, height: 1024 },
      { width: 1440, height: 1000 },
    ]) {
      await requester.setViewportSize(viewport);
      await requester.goto(sessionPath);
      await expect(
        requester.getByRole("heading", { name: destination }),
      ).toBeVisible();
      expect(
        await requester.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  } finally {
    await buyerContext.close();
    await requesterContext.close();
  }
});
