import { Buffer as BufferPolyfill } from "buffer";

type WriteBigUInt64LE = (value: bigint, offset?: number) => number;

function ensureWriteBigUInt64LE(proto: any) {
  if (!proto || typeof proto.writeBigUInt64LE === "function") return;
  // Minimal implementation compatible with Node Buffer API shape.
  const impl: WriteBigUInt64LE = function (this: { [k: number]: number }, value: bigint, offset = 0) {
    let v = BigInt(value);
    for (let i = 0; i < 8; i++) {
      // eslint-disable-next-line no-bitwise
      this[offset + i] = Number((v >> BigInt(8 * i)) & BigInt(0xff));
    }
    return offset + 8;
  };
  proto.writeBigUInt64LE = impl;
}

// Make Buffer available globally for libraries that expect it.
// Prefer an existing global Buffer if present; otherwise use the `buffer` package.
const BufferImpl: any = (globalThis as any).Buffer ?? BufferPolyfill;
if (typeof window !== "undefined") {
  (window as any).Buffer = BufferImpl;
}
(globalThis as any).Buffer = BufferImpl;

// Ensure the BigInt write helper exists regardless of whether callers are using Buffer or Uint8Array.
ensureWriteBigUInt64LE(BufferImpl?.prototype);
ensureWriteBigUInt64LE(Uint8Array.prototype);

export {};

