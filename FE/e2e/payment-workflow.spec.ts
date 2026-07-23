import { expect, test, type Page } from "@playwright/test";

test.setTimeout(120_000);

function dateTimeLocal(millisecondsFromNow: number) {
  const date = new Date(Date.now() + millisecondsFromNow);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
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

test("completes private payment proof review, replacement, and reconciliation", async ({
  browser,
}) => {
  const unique = Date.now().toString(36);
  const password = `Browser-P4-${unique}-safe`;
  const destination = `Pembayaran E2E ${unique}`;
  const requesterName = `Requester Bayar ${unique}`;
  const buyerContext = await browser.newContext();
  const requesterContext = await browser.newContext();
  const buyer = await buyerContext.newPage();
  const requester = await requesterContext.newPage();

  try {
    await register(
      buyer,
      `Buyer Bayar ${unique}`,
      `buyer-payment-${unique}@example.com`,
      password,
    );
    await buyer.getByRole("link", { name: "Buat sesi titip" }).click();
    await buyer.getByLabel("Tujuan pembelian").fill(destination);
    await buyer.getByLabel("Batas pesanan").fill(dateTimeLocal(3_600_000));
    await buyer.getByLabel("Penyedia pembayaran").fill("BCA");
    await buyer.getByLabel("Nomor rekening").fill("1234567890");
    await buyer
      .getByLabel("Nama pemilik rekening")
      .fill(`Buyer Bayar ${unique}`);
    await buyer.getByRole("button", { name: "Buat sesi titip" }).click();
    await expect(buyer).toHaveURL(/\/sessions\/[0-9a-f-]+\?created=1$/);
    const sessionPath = new URL(buyer.url()).pathname;

    await register(
      requester,
      requesterName,
      `requester-payment-${unique}@example.com`,
      password,
    );
    await requester.goto(sessionPath);
    await expect(
      requester.getByRole("heading", { name: destination }),
    ).toBeVisible();
    await requester.getByRole("link", { name: "Titip pesanan" }).click();
    await requester.getByLabel("Nama item").fill("Ayam panggang");
    await requester.getByLabel("Jumlah").fill("1");
    await requester.getByLabel("Perkiraan harga satuan").fill("25000");
    await requester.getByRole("button", { name: "Kirim pesanan" }).click();

    await buyer.goto(`${sessionPath}/manage`);
    await buyer.getByRole("button", { name: "Tutup pesanan" }).click();
    await buyer.getByRole("button", { name: "Mulai belanja" }).click();
    const item = buyer
      .locator(".managed-item")
      .filter({ hasText: "Ayam panggang" });
    await item.getByLabel("Hasil pembelian").selectOption("PURCHASED");
    await item.getByLabel("Harga akhir per item").fill("27000");
    await item.getByRole("button", { name: "Simpan hasil" }).click();

    await requester.setViewportSize({ width: 390, height: 844 });
    await requester.goto(sessionPath);
    await expect(
      requester.getByRole("heading", {
        name: "Instruksi dan bukti pembayaran",
      }),
    ).toBeVisible();
    await expect(requester.getByText(/Rp\s*27\.000/).first()).toBeVisible();
    await expect(requester.getByText("1234567890")).toBeVisible();
    expect(
      await requester.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    await requester.getByLabel("Bukti pembayaran").setInputFiles({
      name: "receipt-original.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]),
    });
    await requester.getByRole("button", { name: "Kirim bukti" }).click();
    await expect(requester.getByText("Menunggu tinjauan")).toBeVisible();

    await buyer.setViewportSize({ width: 390, height: 844 });
    await buyer.goto(`${sessionPath}/manage`);
    const review = buyer
      .locator(".payment-review-card")
      .filter({ hasText: requesterName });
    await expect(review.getByText("Menunggu tinjauan")).toBeVisible();
    expect(
      await buyer.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await review.getByRole("button", { name: /Lihat bukti/ }).click();
    await expect(
      review.getByRole("img", {
        name: `Bukti pembayaran ${requesterName}`,
      }),
    ).toBeVisible();
    await review
      .getByLabel("Alasan penolakan")
      .fill("Nominal pada bukti kurang jelas.");
    await review.getByRole("button", { name: "Tolak bukti" }).click();
    await expect(
      review.getByText("Menunggu bukti pengganti dari pemesan."),
    ).toBeVisible();

    await requester.goto(sessionPath);
    await expect(
      requester.getByText("Nominal pada bukti kurang jelas."),
    ).toBeVisible();
    await requester.getByLabel("Bukti pembayaran").setInputFiles({
      name: "receipt-replacement.png",
      mimeType: "image/png",
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    });
    await requester.getByRole("button", { name: "Ganti bukti" }).click();
    await expect(requester.getByText("Menunggu tinjauan")).toBeVisible();

    await buyer.goto(`${sessionPath}/manage`);
    const replacementReview = buyer
      .locator(".payment-review-card")
      .filter({ hasText: requesterName });
    await replacementReview
      .getByRole("button", { name: "Konfirmasi pembayaran" })
      .click();
    await expect(
      replacementReview.getByText("Pembayaran telah dikonfirmasi."),
    ).toBeVisible();
    await expect(buyer.getByText(/Rp\s*27\.000/).nth(1)).toBeVisible();
    await expect(
      buyer.locator(".payment-count-grid").getByText("1", { exact: true }),
    ).toBeVisible();

    await requester.goto(sessionPath);
    await expect(requester.getByText("Lunas")).toBeVisible();
    await expect(
      requester.getByText("Pembeli telah mengonfirmasi pembayaran ini."),
    ).toBeVisible();
  } finally {
    await buyerContext.close();
    await requesterContext.close();
  }
});
