import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { useSite } from '../SiteContext'

export default function NotFound() {
  const { t } = useSite()
  return (
    <div className="container section center">
      <Seo title={t.common.notFoundTitle} description={t.common.notFoundDesc} path="/404" noindex />
      <h1>404</h1>
      <p className="lead">{t.common.notFoundDesc}</p>
      <Link className="btn btn-primary" to="/">{t.common.backHome}</Link>
    </div>
  )
}
