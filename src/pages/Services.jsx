import ServicesSection from '../components/ServicesSection.jsx'

function Services() {
  return (
    // Tall enough that the footer stays covered while the content loads.
    <div className="min-h-screen">
      <ServicesSection underNavbar />
    </div>
  )
}

export default Services
