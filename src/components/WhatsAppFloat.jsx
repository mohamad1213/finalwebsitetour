import { useSite } from '../SiteContext'
import { WhatsAppIcon } from './ui'

// Tombol WhatsApp mengambang di semua halaman (FR-06)
export default function WhatsAppFloat() {
  const { site, t, waLink, trackWA } = useSite()
  return (
    <a
      className="wa-float"
      href={waLink(t.home.waConsultMsg.replace('{brand}', site.brand_name))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.nav.chatWa}
      onClick={() => trackWA('floating')}
    >
      <WhatsAppIcon size={28} />
    </a>
  )
}
