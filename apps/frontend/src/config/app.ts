export interface AppConfig {
  /** Nama utama aplikasi yang tampil di headbar, tab browser, dan halaman auth */
  name: string;
  /** Singkatan / inisial fallback jika logo gambar dikosongkan */
  shortName: string;
  /** Subjudul singkat yang tampil di bawah nama aplikasi pada headbar/sidebar */
  tagline: string;
  /** Deskripsi aplikasi untuk metadata HTML dan halaman login/register */
  description: string;
  /** Konfigurasi logo aplikasi untuk headbar & halaman auth */
  logo: {
    /** Path gambar di folder public/ (contoh: "/logo.svg") atau kosongkan "" untuk fallback inisial */
    src: string;
    alt: string;
  };
  /** Konfigurasi logo thumbnail untuk favicon tab browser & OpenGraph */
  thumbnail: {
    /** Path gambar thumbnail (OpenGraph / preview link) */
    src: string;
    /** Path icon/favicon utama */
    icon: string;
    /** Path icon untuk Apple touch devices */
    appleIcon?: string;
    alt: string;
  };
}

export const APP_CONFIG: AppConfig = {
  name: "NexusAdmin",
  shortName: "NA",
  tagline: "Admin Template",
  description:
    "Template Aplikasi Web Modern dengan Next.js, Express, PostgreSQL & Prisma",
  logo: {
    src: "/logo.svg",
    alt: "NexusAdmin Logo",
  },
  thumbnail: {
    src: "/thumbnail.svg",
    icon: "/thumbnail.svg",
    appleIcon: "/thumbnail.svg",
    alt: "NexusAdmin Thumbnail",
  },
};
