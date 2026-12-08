import { useMemo } from 'react'
import ServicesArcCarousel from './curved-arc-image.jsx'
import { useSanityQuery } from '../lib/useSanityQuery.js'
import { homePageQuery } from '../lib/queries.js'
import { urlFor } from '../lib/sanity.js'

// The services carousel with its Sanity content (edited on the Home page document).
function ServicesSection({ underNavbar = false }) {
  const { data } = useSanityQuery(homePageQuery)
  const heading = data?.servicesHeading ?? 'Services'

  const items = useMemo(
    () =>
      (data?.services ?? []).map((service) => ({
        src: service.image ? urlFor(service.image).width(800).url() : null,
        alt: service.name,
        title: service.name,
        price: service.price,
        description: service.description,
      })),
    [data],
  )

  return (
    <section id="services">
      {items.length > 0 && (
        <ServicesArcCarousel items={items} heading={heading} underNavbar={underNavbar} />
      )}
    </section>
  )
}

export default ServicesSection
