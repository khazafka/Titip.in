export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024;

export const PAYMENT_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type PaymentProofMimeType = (typeof PAYMENT_PROOF_MIME_TYPES)[number];

type FileMetadata = {
  size: number;
  type: string;
};

export function validatePaymentProofFile(file: FileMetadata): string | null {
  if (file.size < 1) {
    return "File bukti pembayaran kosong.";
  }

  if (
    !PAYMENT_PROOF_MIME_TYPES.includes(file.type as PaymentProofMimeType)
  ) {
    return "Gunakan file JPG, JPEG, PNG, atau WebP.";
  }

  if (file.size > MAX_PAYMENT_PROOF_BYTES) {
    return "Ukuran file maksimal 5 MB.";
  }

  return null;
}

function matchesBytes(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

function matchesAscii(
  bytes: Uint8Array,
  offset: number,
  expected: string,
): boolean {
  return [...expected].every(
    (character, index) => bytes[offset + index] === character.charCodeAt(0),
  );
}

export async function validatePaymentProofBytes(
  file: File,
): Promise<string | null> {
  const metadataError = validatePaymentProofFile(file);
  if (metadataError) {
    return metadataError;
  }

  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const valid =
    (file.type === "image/jpeg" &&
      matchesBytes(bytes, [0xff, 0xd8, 0xff])) ||
    (file.type === "image/png" &&
      matchesBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    (file.type === "image/webp" &&
      matchesAscii(bytes, 0, "RIFF") &&
      matchesAscii(bytes, 8, "WEBP"));

  return valid
    ? null
    : "Isi file tidak sesuai dengan format gambar yang dipilih.";
}
