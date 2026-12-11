import { FeatureCard, H2, Img } from '@/components/doc'
import { useI18n } from '@/i18n'
import { Rich } from '@/i18n/Rich'
import img0 from '@/assets/images/free-ran-ue.jpg'

export const title = 'free-ran-ue'

const FEATURES = [
  { key: 'registration', to: '/doc-user-guide/02-free-ran-ue/' },
  { key: 'nrdc', to: '/doc-user-guide/05-static-nrdc/' },
  { key: 'xn', to: '/doc-user-guide/15-xn-handover/' },
  { key: 'n2', to: '/doc-user-guide/17-n2-handover/' },
  { key: 'multiUe', to: '/doc-user-guide/12-multi-ue/' },
  { key: 'frush', to: '/doc-user-guide/13-frush/' },
] as const

/** Home page overview. Text comes from the dictionaries in `src/i18n/`. */
export default function Page() {
  const o = useI18n().t.home.overview
  return (
    <>
      <h1 id="free-ran-ue">free-ran-ue</h1>

      <p>
        <Img src={img0} alt="free-ran-ue" />
      </p>

      <H2 id="introduction">
        <strong>{o.introTitle}</strong>
      </H2>

      {o.intro.map((text) => (
        <p key={text}>
          <Rich text={text} />
        </p>
      ))}

      <H2 id="support-features">
        <strong>{o.featuresTitle}</strong>
      </H2>

      <ul>
        {FEATURES.map(({ key, to }) => (
          <FeatureCard key={key} to={to} title={o.features[key].title}>
            {o.features[key].desc}
          </FeatureCard>
        ))}
      </ul>

      <p>
        <Rich text={o.more} />
      </p>
    </>
  )
}
