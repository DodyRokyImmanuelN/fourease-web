"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function SearchBox({
  path,
  query = "",
  status,
}: {
  path: string;
  query?: string;
  status?: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function search(value: string) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (value.trim()) params.set("cari", value.trim());
    router.replace(params.size > 0 ? `${path}?${params}` : path, {
      scroll: false,
    });
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        search(text);
      }}
    >
      <input
        type="search"
        value={text}
        maxLength={100}
        placeholder="Cari judul"
        aria-label="Cari judul"
        onChange={(event) => {
          const { value } = event.target;
          setText(value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(value), 350);
        }}
      />
    </form>
  );
}
