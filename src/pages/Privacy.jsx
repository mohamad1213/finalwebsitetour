import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { Breadcrumbs } from '../components/ui'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Privacy() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const title = isEn
    ? `Privacy Policy - ${site.brand_name}`
    : `Kebijakan Privasi - ${site.brand_name}`
  const description = isEn
    ? `How ${site.brand_name} collects and protects inquiry data when planning your Borneo tour.`
    : `Kebijakan privasi ${site.brand_name} terkait data formulir inquiry dan komunikasi perjalanan.`

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: isEn ? 'Privacy Policy' : 'Kebijakan Privasi', path: '/kebijakan-privasi' },
  ]

  return (
    <div className="container section narrow">
      <Seo
        title={title}
        description={description}
        path="/kebijakan-privasi"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}</h1>
        <p className="lead">{description}</p>
      </header>

      <section>
        <h2>{isEn ? '1. Information We Collect' : '1. Data yang Kami Kumpulkan'}</h2>
        <p>
          {isEn
            ? 'When you submit an inquiry form, we only collect the details you provide (name, WhatsApp/phone number, optional email, travel dates, group size, and trip notes) to prepare your Borneo tour itinerary.'
            : 'Saat Anda mengisi formulir inquiry, kami hanya mengumpulkan data yang Anda kirimkan (nama, nomor WhatsApp/telepon, email opsional, rencana tanggal, jumlah peserta, dan catatan perjalanan) untuk menyusun itinerary wisata Anda.'}
        </p>

        <h2>{isEn ? '2. How We Use Your Data' : '2. Penggunaan Informasi'}</h2>
        <p>
          {isEn
            ? 'Your contact details are used solely to respond to trip inquiries, confirm klotok or transport availability, and coordinate travel logistics. We never sell or share customer data with unrelated third parties.'
            : 'Data kontak digunakan semata-mata untuk merespons permintaan paket wisata, mengecek ketersediaan kapal klotok/transportasi, dan berkoordinasi selama persiapan perjalanan. Kami tidak menjual data pelanggan kepada pihak lain.'}
        </p>

        <h2>{isEn ? '3. Preferences & Analytics' : '3. Preferensi Bahasa & Analitik'}</h2>
        <p>
          {isEn
            ? 'Your selected language preference (ID/EN) is stored locally in your browser. If Google Analytics is enabled in site settings, anonymized aggregate traffic metrics may be collected.'
            : 'Pilihan bahasa (Indonesia/English) disimpan di penyimpanan lokal browser Anda. Apabila Google Analytics diaktifkan pada pengaturan situs, metrik kunjungan agregat dapat dicatat.'}
        </p>

        <h2>{isEn ? '4. Contact for Data Requests' : '4. Kontak Permintaan Data'}</h2>
        <p>
          {/* TODO: Tambahkan alamat email resmi penanggung jawab privasi di Pengaturan Situs. */}
          {isEn
            ? `To update or delete your inquiry records, please contact ${site.brand_name} via WhatsApp (+${site.whatsapp_number})${site.contact_email ? ` or ${site.contact_email}` : ''}.`
            : `Untuk memperbarui atau menghapus data inquiry Anda, hubungi ${site.brand_name} melalui WhatsApp (+${site.whatsapp_number})${site.contact_email ? ` atau ${site.contact_email}` : ''}.`}
        </p>
      </section>

      <p className="section-sub">
        <Link className="btn btn-outline" to="/syarat-ketentuan">{t.faq.termsTitle}</Link>{' '}
        <Link className="btn btn-primary" to="/kontak">{t.nav.contact}</Link>
      </p>
    </div>
  )
}
