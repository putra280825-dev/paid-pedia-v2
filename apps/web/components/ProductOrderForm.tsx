"use client";

import { useState } from "react";
import {
  ArrowRight,
  AtSign,
  CheckCircle2,
  Gamepad2,
  KeyRound,
  MessageCircle,
  Minus,
  Plus,
  TicketPercent,
  UserRound,
  Mail,
  ShoppingBag,
} from "lucide-react";

type OrderFormType =
  | "GENERAL"
  | "TOPUP"
  | "JOKI"
  | "ACCOUNT"
  | "SOSMED";

type ProductOrderFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  unitPrice: number;
  stock: number;
  formType?: OrderFormType;
};

const inputClassName =
  "h-12 w-full rounded-xl border border-white/10 bg-black/25 px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-yellow-300/60 focus:ring-4 focus:ring-yellow-300/[0.07]";

const labelClassName =
  "mb-2 block text-sm font-semibold text-zinc-300";

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ProductOrderForm({
  action,
  unitPrice,
  stock,
  formType = "GENERAL",
}: ProductOrderFormProps) {
  const [quantity, setQuantity] = useState(1);
  const available = Math.max(0, stock);
  const canOrder = available > 0;

  function updateQuantity(value: number) {
    if (!canOrder || !Number.isFinite(value)) return;
    setQuantity(Math.min(available, Math.max(1, Math.floor(value))));
  }

  const estimatedSubtotal = unitPrice * quantity;

  return (
    <form action={action} className="space-y-6">
      <section>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-300">
            <UserRound className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-extrabold text-white">Data pemesan</h2>
            <p className="text-xs text-zinc-500">Isi data yang bisa lu akses.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="order-name" className="mb-2 block text-sm font-semibold text-zinc-300">
              Nama lengkap
            </label>
            <input
              id="order-name"
              type="text"
              name="name"
              placeholder="Masukkan nama kamu"
              autoComplete="name"
              required
              maxLength={120}
              className="h-12 w-full rounded-xl border border-white/10 bg-black/25 px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-yellow-300/60 focus:ring-4 focus:ring-yellow-300/[0.07]"
            />
          </div>

          <div>
            <label htmlFor="order-email" className="mb-2 block text-sm font-semibold text-zinc-300">
              Email aktif
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="order-email"
                type="email"
                name="email"
                placeholder="email@example.com"
                autoComplete="email"
                required
                maxLength={254}
                className="h-12 w-full rounded-xl border border-white/10 bg-black/25 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-yellow-300/60 focus:ring-4 focus:ring-yellow-300/[0.07]"
              />
            </div>
            <p className="mt-2 text-xs leading-5 text-zinc-500">
              Gunakan email yang bisa lu buka untuk mengecek status pesanan.
            </p>
          </div>
        </div>
      </section>

      <div className="h-px bg-white/[0.07]" />

      {formType !== "GENERAL" && (
        <>
          <section>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-300">
                {formType === "TOPUP" && <Gamepad2 className="h-4 w-4" />}
                {formType === "JOKI" && <KeyRound className="h-4 w-4" />}
                {formType === "ACCOUNT" && <MessageCircle className="h-4 w-4" />}
                {formType === "SOSMED" && <AtSign className="h-4 w-4" />}
              </span>
              <div>
                <h2 className="font-extrabold text-white">
                  {formType === "TOPUP" && "Data top up"}
                  {formType === "JOKI" && "Data akun joki"}
                  {formType === "ACCOUNT" && "Kontak pengiriman akun"}
                  {formType === "SOSMED" && "Data target sosmed"}
                </h2>
                <p className="text-xs text-zinc-500">
                  {formType === "TOPUP" && "Pastikan User ID dan Server ID sesuai akun game kamu."}
                  {formType === "JOKI" && "Data ini dipakai penjoki untuk login dan mengerjakan akun kamu."}
                  {formType === "ACCOUNT" && "Akun dikirim manual lewat WhatsApp setelah pembayaran."}
                  {formType === "SOSMED" && "Pastikan username atau link target sudah benar."}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {formType === "TOPUP" && (
                <>
                  <div>
                    <label htmlFor="order-game-user-id" className={labelClassName}>
                      User ID
                    </label>
                    <input
                      id="order-game-user-id"
                      type="text"
                      name="gameUserId"
                      placeholder="Contoh: 12345678"
                      autoComplete="off"
                      required
                      maxLength={100}
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="order-game-server-id" className={labelClassName}>
                      Server ID
                    </label>
                    <input
                      id="order-game-server-id"
                      type="text"
                      name="gameServerId"
                      placeholder="Contoh: 1234"
                      autoComplete="off"
                      required
                      maxLength={50}
                      className={inputClassName}
                    />
                    <p className="mt-2 text-xs leading-5 text-zinc-500">
                      Biasanya angka di dalam kurung di samping User ID pada profil game.
                    </p>
                  </div>
                </>
              )}

              {formType === "JOKI" && (
                <>
                  <div>
                    <label htmlFor="order-login-via" className={labelClassName}>
                      Login via
                    </label>
                    <select
                      id="order-login-via"
                      name="loginVia"
                      required
                      defaultValue=""
                      className={inputClassName}
                    >
                      <option value="" disabled>
                        Pilih cara login akun kamu
                      </option>
                      <option value="Moonton">Moonton</option>
                      <option value="Google">Google</option>
                      <option value="Facebook">Facebook</option>
                      <option value="VK">VK</option>
                      <option value="TikTok">TikTok</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="order-account-identifier" className={labelClassName}>
                      Email / No. HP / ID Akun
                    </label>
                    <input
                      id="order-account-identifier"
                      type="text"
                      name="accountIdentifier"
                      placeholder="Email, nomor HP, atau ID akun game kamu"
                      autoComplete="off"
                      required
                      maxLength={160}
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="order-account-password" className={labelClassName}>
                      Password akun
                    </label>
                    <input
                      id="order-account-password"
                      type="text"
                      name="accountPassword"
                      placeholder="Password akun game kamu"
                      autoComplete="off"
                      required
                      maxLength={200}
                      className={inputClassName}
                    />
                    <p className="mt-2 text-xs leading-5 text-zinc-500">
                      Hanya dipakai penjoki untuk menyelesaikan pesanan kamu.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="order-start-rank" className={labelClassName}>
                      Rank awal
                    </label>
                    <input
                      id="order-start-rank"
                      type="text"
                      name="startRank"
                      placeholder="Contoh: Epic V"
                      autoComplete="off"
                      required
                      maxLength={60}
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="order-target-rank" className={labelClassName}>
                      Rank tujuan
                    </label>
                    <input
                      id="order-target-rank"
                      type="text"
                      name="targetRank"
                      placeholder="Contoh: Mythic Glory"
                      autoComplete="off"
                      required
                      maxLength={60}
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="order-request-hero" className={labelClassName}>
                      Request hero (opsional)
                    </label>
                    <input
                      id="order-request-hero"
                      type="text"
                      name="requestHero"
                      placeholder="Minimal 3 hero, pisahkan dengan koma"
                      autoComplete="off"
                      maxLength={300}
                      className={inputClassName}
                    />
                  </div>
                </>
              )}

              {formType === "SOSMED" && (
                <div>
                  <label htmlFor="order-target-account" className={labelClassName}>
                    Username / link target
                  </label>
                  <input
                    id="order-target-account"
                    type="text"
                    name="targetAccount"
                    placeholder="Contoh: @username atau link profil / postingan"
                    autoComplete="off"
                    required
                    maxLength={300}
                    className={inputClassName}
                  />
                </div>
              )}

              <div>
                <label htmlFor="order-whatsapp" className={labelClassName}>
                  Nomor WhatsApp
                </label>
                <input
                  id="order-whatsapp"
                  type="tel"
                  name="whatsapp"
                  placeholder="08xxxxxxxxxx"
                  autoComplete="tel"
                  required
                  maxLength={30}
                  className={inputClassName}
                />
                <p className="mt-2 text-xs leading-5 text-zinc-500">
                  Penjual akan menghubungi kamu lewat nomor ini terkait pesanan kamu.
                </p>
              </div>

              {formType !== "TOPUP" && (
                <div>
                  <label htmlFor="order-customer-note" className={labelClassName}>
                    Catatan (opsional)
                  </label>
                  <textarea
                    id="order-customer-note"
                    name="customerNote"
                    placeholder="Catatan tambahan untuk penjual"
                    autoComplete="off"
                    maxLength={1000}
                    rows={3}
                    className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-yellow-300/60 focus:ring-4 focus:ring-yellow-300/[0.07]"
                  />
                </div>
              )}
            </div>
          </section>

          <div className="h-px bg-white/[0.07]" />
        </>
      )}

      <section>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-300">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-extrabold text-white">Jumlah pesanan</h2>
            <p className="text-xs text-zinc-500">Stok tersedia: {available} unit.</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-3">
          <div>
            <p className="text-sm font-semibold text-white">Kuantitas</p>
            <p className="mt-1 text-xs text-zinc-500">Minimal 1 unit</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => updateQuantity(quantity - 1)}
              disabled={!canOrder || quantity <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-yellow-300/40 hover:text-yellow-300 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              name="qty"
              aria-label="Jumlah pesanan"
              min={1}
              max={Math.max(available, 1)}
              value={quantity}
              onChange={(event) => updateQuantity(Number(event.currentTarget.value))}
              required
              disabled={!canOrder}
              className="w-12 appearance-none bg-transparent text-center text-base font-extrabold text-white outline-none disabled:opacity-40"
            />
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => updateQuantity(quantity + 1)}
              disabled={!canOrder || quantity >= available}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-yellow-300/40 hover:text-yellow-300 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-yellow-300/15 bg-yellow-300/[0.06] px-4 py-3">
          <span className="text-sm text-zinc-400">Estimasi subtotal</span>
          <span className="text-base font-black text-yellow-300">{formatRupiah(estimatedSubtotal)}</span>
        </div>
        <p className="mt-2 text-xs leading-5 text-zinc-500">
          Total akhir dan diskon voucher akan divalidasi saat pesanan dibuat.
        </p>
      </section>

      <div className="h-px bg-white/[0.07]" />

      <section>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-300/20 bg-yellow-300/10 text-yellow-300">
            <TicketPercent className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-extrabold text-white">Voucher diskon</h2>
            <p className="text-xs text-zinc-500">Bagian ini opsional.</p>
          </div>
        </div>
        <input
          type="text"
          name="voucherCode"
          placeholder="Masukkan kode voucher"
          autoComplete="off"
          maxLength={100}
          className="h-12 w-full rounded-xl border border-white/10 bg-black/25 px-4 text-sm uppercase text-white outline-none transition placeholder:normal-case placeholder:text-zinc-600 focus:border-yellow-300/60 focus:ring-4 focus:ring-yellow-300/[0.07]"
        />
        <p className="mt-2 text-xs leading-5 text-zinc-500">
          Diskon diterapkan jika kode voucher aktif dan memenuhi ketentuan.
        </p>
      </section>

      <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p className="text-xs leading-5 text-zinc-400">
            Periksa kembali nama, email, jumlah, dan voucher sebelum membuat pesanan. Pastikan semua data sudah benar.
          </p>
        </div>
      </div>

      <button
        type="submit"
        className="group flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 px-5 py-4 text-sm font-black text-black shadow-[0_8px_28px_rgba(250,204,21,0.10)] transition hover:-translate-y-0.5 hover:bg-yellow-200 hover:shadow-[0_12px_36px_rgba(250,204,21,0.17)] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
      >
        {canOrder ? "Buat Pesanan" : "Stok Habis"}
        {canOrder && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
      </button>
      <p className="text-center text-[11px] leading-5 text-zinc-600">
        Dengan membuat pesanan, pastikan data yang dimasukkan benar.
      </p>
    </form>
  );
}
