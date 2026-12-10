"use client";

import { useRouter } from "next/navigation";

type LanguageSwitcherProps = {
  language: "id" | "en";
};

export default function LanguageSwitcher({ language }: LanguageSwitcherProps) {
  const router = useRouter();

  function changeLanguage(nextLanguage: "id" | "en") {
    document.cookie = "paidpedia-language=" + nextLanguage + "; Path=/; Max-Age=31536000; SameSite=Lax";
    router.refresh();
  }

  return (
    <label className="relative flex h-7 items-center rounded-lg border border-white/10 bg-[#202023] px-2">
      <span className="mr-1.5 text-[10px] text-zinc-400">Bahasa</span>
      <select
        aria-label="Pilih bahasa"
        value={language}
        onChange={(event) => changeLanguage(event.target.value as "id" | "en")}
        className="cursor-pointer bg-transparent text-xs text-white outline-none"
      >
        <option value="id" className="bg-zinc-900">Indonesia</option>
        <option value="en" className="bg-zinc-900">English</option>
      </select>
    </label>
  );
}



