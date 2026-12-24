"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { chooseNeed, type Service } from "@/lib/needs";

const rupiah = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

const menu = [
  { name: "Kopi hitam", price: 15000, stock: 24, image: "menu-kopi-hitam" },
  { name: "Cappuccino", price: 24000, stock: 18, image: "menu-cappuccino" },
  { name: "Latte", price: 25000, stock: 31, image: "menu-latte" },
  { name: "Kopi susu", price: 18000, stock: 12, image: "menu-kopi-susu" },
  { name: "Croissant", price: 28000, stock: 9, image: "menu-croissant" },
  { name: "Americano", price: 20000, stock: 20, image: "menu-americano" },
];

function MenuPhoto({ image }: { image: string }) {
  return (
    <Image
      src={`/beranda/${image}.webp`}
      alt=""
      width={320}
      height={320}
      sizes="200px"
    />
  );
}

function PosDemo() {
  const [sold, setSold] = useState<number[]>(menu.map(() => 0));
  const count = sold.reduce((sum, n) => sum + n, 0);
  const total = sold.reduce((sum, n, i) => sum + n * menu[i].price, 0);

  return (
    <>
      <div className="app-top">
        Kasir <span className="app-note">{count} barang</span>
      </div>
      <div className="menu-grid">
        {menu.map((item, i) => {
          const left = item.stock - sold[i];
          return (
            <button
              key={item.name}
              type="button"
              className="menu-item"
              disabled={left === 0}
              onClick={() =>
                setSold(sold.map((n, index) => (index === i ? n + 1 : n)))
              }
            >
              <MenuPhoto image={item.image} />
              {item.name}
              <small>
                {rupiah(item.price)}
                <br />
                Sisa {left}
              </small>
            </button>
          );
        })}
      </div>
      <div className="app-total" aria-live="polite">
        Total <b>{rupiah(total)}</b>
      </div>
    </>
  );
}

const months = [
  { label: "Okt", revenue: "31,2", bars: [40, 55, 38, 62, 58] },
  { label: "Nov", revenue: "39,8", bars: [52, 48, 70, 66, 82] },
  { label: "Des", revenue: "48,6", bars: [60, 74, 68, 88, 100] },
];

function ErpDemo() {
  const [active, setActive] = useState(2);
  const month = months[active];

  return (
    <>
      <div className="app-top">
        Ringkasan
        <span className="app-months">
          {months.map((item, i) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              {item.label}
            </button>
          ))}
        </span>
      </div>
      <div className="app-figure">Rp {month.revenue} jt</div>
      <div className="app-bars" aria-hidden="true">
        {month.bars.map((height, i) => (
          <i key={i} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="app-row">
        Pembelian <span className="tag tag-wait">2 menunggu</span>
      </div>
      <div className="app-row">
        Stok menipis <span className="tag tag-low">3 barang</span>
      </div>
    </>
  );
}

const stages = ["Baru", "Nego", "Deal"];
const leads = [
  { name: "Raka Aditya", need: "Website", stage: 0 },
  { name: "CV Sinar", need: "ERP", stage: 0 },
  { name: "Ibu Maya", need: "Booking", stage: 1 },
  { name: "Pak Hendra", need: "HRIS", stage: 2 },
  { name: "SD Melati", need: "LMS", stage: 0 },
  { name: "Toko Ananda", need: "POS", stage: 1 },
  { name: "Klinik Asri", need: "Booking", stage: 2 },
];

function CrmDemo() {
  const [position, setPosition] = useState(leads.map((lead) => lead.stage));

  return (
    <>
      <div className="app-top">Calon pelanggan</div>
      <div className="board">
        {stages.map((stage, column) => (
          <div key={stage}>
            <p>{stage}</p>
            {leads.map((lead, i) =>
              position[i] === column ? (
                <button
                  key={lead.name}
                  type="button"
                  onClick={() =>
                    setPosition(
                      position.map((at, index) =>
                        index === i ? (at + 1) % stages.length : at,
                      ),
                    )
                  }
                >
                  {lead.name}
                  <small>{lead.need}</small>
                </button>
              ) : null,
            )}
          </div>
        ))}
      </div>
    </>
  );
}

const staff = [
  { name: "Dina Putri", time: "07.51", status: "Hadir" },
  { name: "Bima Saputra", time: "07.58", status: "Hadir" },
  { name: "Laras Wening", time: "08.16", status: "Hadir" },
  { name: "Yoga Pratama", time: "", status: "Cuti" },
];

function HrisDemo() {
  const [present, setPresent] = useState(false);
  const you = {
    name: "Anda",
    time: present ? "08.02" : "",
    status: present ? "Hadir" : "Belum",
  };

  return (
    <>
      <div className="app-top">Kehadiran hari ini</div>
      <div className="clock">
        <span>08.02</span>
        <button
          type="button"
          className="btn"
          aria-pressed={present}
          onClick={() => setPresent(!present)}
        >
          {present ? "Tercatat ✓" : "Absen masuk"}
        </button>
      </div>
      {[you, ...staff].map((person) => (
        <div key={person.name} className="app-row">
          {person.name}
          <span className="app-time">{person.time}</span>
          <span className={`tag tag-${person.status.toLowerCase()}`}>
            {person.status}
          </span>
        </div>
      ))}
    </>
  );
}

const lessons = [
  "Bilangan bulat",
  "Pecahan",
  "Persentase",
  "Perbandingan",
  "Latihan soal",
];

function LmsDemo() {
  const [done, setDone] = useState([true, true, false, false, false]);
  const percent = (done.filter(Boolean).length / lessons.length) * 100;

  return (
    <>
      <div className="app-top">
        Matematika dasar <span>{percent}%</span>
      </div>
      <div className="progress">
        <i style={{ width: `${percent}%` }} />
      </div>
      {lessons.map((lesson, i) => (
        <button
          key={lesson}
          type="button"
          className="app-row"
          aria-pressed={done[i]}
          onClick={() =>
            setDone(done.map((value, index) => (index === i ? !value : value)))
          }
        >
          {lesson}
          <span className="check" aria-hidden="true">
            {done[i] ? "✓" : ""}
          </span>
        </button>
      ))}
    </>
  );
}

const colors = [
  { name: "Hijau", value: "#367d21" },
  { name: "Merah bata", value: "#b4432a" },
  { name: "Biru tua", value: "#2b3a67" },
  { name: "Cokelat", value: "#8a5a2b" },
];

function WebsiteDemo() {
  const [color, setColor] = useState(colors[1].value);

  return (
    <>
      <div className="site-hero">
        <Image
          src="/beranda/barista.webp"
          alt=""
          fill
          sizes="(min-width: 800px) 580px, 100vw"
        />
        <p className="site-nav">
          <b>Kedai Rindang</b> <span>Menu &nbsp; Lokasi</span>
        </p>
        <p className="site-title">Kopi enak, dekat rumah.</p>
        <span className="site-button" style={{ background: color }}>
          Lihat menu
        </span>
      </div>
      <div className="menu-grid">
        {[menu[1], menu[4], menu[2]].map((item) => (
          <div key={item.name} className="menu-item">
            <MenuPhoto image={item.image} />
            {item.name}
            <small style={{ color }}>{rupiah(item.price)}</small>
          </div>
        ))}
      </div>
      <div className="swatches">
        {colors.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-label={`Warna ${item.name}`}
            aria-pressed={item.value === color}
            style={{ background: item.value }}
            onClick={() => setColor(item.value)}
          />
        ))}
      </div>
    </>
  );
}

type System = {
  id: string;
  tab: string;
  title: string;
  text: string;
  hint: string;
  service: Service;
  icon: ReactNode;
  demo: ReactNode;
};

const systems: System[] = [
  {
    id: "pos",
    tab: "POS",
    title: "Point of Sale",
    text: "Jualan tercatat, stok ikut berkurang.",
    hint: "Tekan barangnya",
    service: "Point of Sale (POS)",
    icon: (
      <path d="M4 4h16v7H4zM4 11l-1 9h18l-1-9M8 15h.01M12 15h.01M16 15h.01" />
    ),
    demo: <PosDemo />,
  },
  {
    id: "erp",
    tab: "ERP",
    title: "Enterprise Resource Planning",
    text: "Stok, pembelian, dan keuangan jadi satu.",
    hint: "Ganti bulannya",
    service: "ERP",
    icon: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
    demo: <ErpDemo />,
  },
  {
    id: "crm",
    tab: "CRM",
    title: "Customer Relationship Management",
    text: "Tidak ada calon pelanggan yang terlupa.",
    hint: "Tekan namanya untuk pindah tahap",
    service: "CRM",
    icon: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 010 8M18 14c3 1 4 3 4 7" />
      </>
    ),
    demo: <CrmDemo />,
  },
  {
    id: "hris",
    tab: "HRIS",
    title: "Human Resource Information System",
    text: "Absensi, cuti, dan gaji tanpa rekap manual.",
    hint: "Coba absen",
    service: "HRIS",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </>
    ),
    demo: <HrisDemo />,
  },
  {
    id: "lms",
    tab: "LMS",
    title: "Learning Management System",
    text: "Materi, tugas, dan nilai di satu tempat.",
    hint: "Tandai selesai",
    service: "LMS",
    icon: <path d="M2 8l10-5 10 5-10 5zM6 10v6c3 3 9 3 12 0v-6" />,
    demo: <LmsDemo />,
  },
  {
    id: "website",
    tab: "Website",
    title: "Company Profile",
    text: "Halaman pertama yang bikin orang percaya.",
    hint: "Ganti warnanya",
    service: "Website & Company Profile",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18" />
      </>
    ),
    demo: <WebsiteDemo />,
  },
];

/** Contoh sistem yang bisa langsung dicoba pengunjung. Semua datanya contoh. */
export function SystemDemo() {
  const [activeId, setActiveId] = useState(systems[0].id);
  const active = systems.find((system) => system.id === activeId)!;

  function onArrow(event: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const at = systems.indexOf(active) + step + systems.length;
    const next = systems[at % systems.length];
    setActiveId(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  return (
    <section id="layanan" className="section">
      <div className="heading wrap">
        <h2>
          Bukan cuma dilihat,{" "}
          <span className="circled">
            coba saja
            <svg
              aria-hidden="true"
              viewBox="0 0 200 60"
              preserveAspectRatio="none"
            >
              <path d="M118 4C50 0 4 12 5 32S60 58 112 56 197 44 195 26 130 3 78 8" />
            </svg>
          </span>
        </h2>
      </div>

      <div
        className="tabs"
        role="tablist"
        aria-label="Contoh sistem"
        onKeyDown={onArrow}
      >
        {systems.map((system) => (
          <button
            key={system.id}
            id={`tab-${system.id}`}
            type="button"
            role="tab"
            aria-selected={system === active}
            aria-controls="contoh-sistem"
            tabIndex={system === active ? 0 : -1}
            onClick={() => setActiveId(system.id)}
          >
            <i className={`tone-${system.id}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                {system.icon}
              </svg>
            </i>
            {system.tab}
          </button>
        ))}
      </div>

      <div className="wrap">
        <div
          id="contoh-sistem"
          role="tabpanel"
          aria-labelledby={`tab-${active.id}`}
          className={`panel tone-${active.id}`}
        >
          <div className="panel-text">
            <h3>{active.title}</h3>
            <p>{active.text}</p>
            <a
              className="btn btn-panel"
              href="#kontak"
              onClick={() => chooseNeed(active.service)}
            >
              Mau yang seperti ini
            </a>
            <span className="hint">{active.hint} →</span>
          </div>
          <div key={active.id} className="app">
            {active.demo}
          </div>
        </div>
      </div>
    </section>
  );
}
