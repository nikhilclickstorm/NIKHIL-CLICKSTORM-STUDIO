// src/pages/Home.jsx
import React, { useState } from "react";
import { SITE_CONFIG } from "../data/siteConfig";
import Header from "../components/Header/Header";
import Hero from "../components/Hero/Hero";
import Portfolio from "../components/Portfolio/Portfolio";
import Services from "../components/Services/Services";
import Statistics from "../components/Statistics/Statistics";
import About from "../components/About/About";
import Process from "../components/Process/Process";
import Pricing from "../components/Pricing/Pricing";
import Templates from "../components/Templates/Templates";
import OrderForm from "../components/OrderForm/OrderForm";
import Reviews from "../components/Reviews/Reviews";
import FAQ from "../components/FAQ/FAQ";
import Contact from "../components/Contact/Contact";
import Legal from "../components/Legal/Legal";
import Footer from "../components/Footer/Footer";
import { BackToTopButton, PortfolioLightbox, TemplatePreviewModal } from "../components/Modals/Modals";

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [lightboxState, setLightboxState] = useState({ items: [], index: null });
  const [previewState, setPreviewState] = useState({ template: null, triggerEl: null });
  const [selectedPackageId, setSelectedPackageId] = useState("standard");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [orderRequestId, setOrderRequestId] = useState(0);

  const handleOpenPortfolioImage = (imagePath) => {
    const idx = SITE_CONFIG.portfolio.findIndex((item) => item.image === imagePath);
    setLightboxState({
      items: SITE_CONFIG.portfolio,
      index: idx >= 0 ? idx : 0,
    });
  };

  const handleOpenLightbox = (items, index) => {
    setLightboxState({ items, index });
  };

  const handleSelectService = (serviceOrName) => {
    const serviceObj =
      typeof serviceOrName === "string"
        ? { title: serviceOrName, orderLabel: serviceOrName }
        : serviceOrName;
    const serviceName = serviceObj?.orderLabel || serviceObj?.title || "";

    const map = {
      "Single YouTube Thumbnail": "standard",
      "Gaming Thumbnail Design": "standard",
      "Business & Finance": "standard",
      "Business & Finance Thumbnail": "standard",
      "Vlog Thumbnail Design": "standard",
      "Bulk Thumbnail Packages": "pro",
      "Monthly Creator Partner": "monthly",
      "Monthly Creator Partnership": "monthly",
    };

    setSelectedTemplate(null);
    setSelectedService(serviceObj);
    if (map[serviceName]) {
      setSelectedPackageId(map[serviceName]);
    }
    setOrderRequestId((n) => n + 1);
  };

  const handleSelectPackage = (pkgId) => {
    setSelectedTemplate(null);
    setSelectedService(null);
    setSelectedPackageId(pkgId);
    setOrderRequestId((n) => n + 1);
  };

  const handleSelectTemplateForOrder = (tmpl) => {
    setSelectedService(null);
    setSelectedTemplate(tmpl);
    setSelectedPackageId("template");
    setOrderRequestId((n) => n + 1);
  };

  return (
    <div className="bg-ncs-bg text-ncs-body font-sans antialiased selection:bg-ncs-orange selection:text-white">
      <Header />
      <main id="main-content">
        <Hero onOpenPortfolioImage={handleOpenPortfolioImage} />
        <Portfolio
          items={SITE_CONFIG.portfolio}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onOpenLightbox={handleOpenLightbox}
        />
        <Services onSelectService={handleSelectService} />
        <Statistics />
        <About />
        <Process />
        <Pricing onSelectPackage={handleSelectPackage} />
        <Templates
          templates={SITE_CONFIG.templates}
          onSelectTemplateForOrder={handleSelectTemplateForOrder}
          onPreviewTemplate={(tmpl, _idx, triggerEl) => setPreviewState({ template: tmpl, triggerEl })}
        />
        <OrderForm
          selectedPackageId={selectedPackageId}
          selectedTemplate={selectedTemplate}
          selectedService={selectedService}
          requestId={orderRequestId}
        />
        <Reviews />
        <FAQ />
        <Contact />
        <Legal />
      </main>
      <Footer />
      <PortfolioLightbox
        items={lightboxState.items}
        index={lightboxState.index}
        onClose={() => setLightboxState({ items: [], index: null })}
        onNavigate={(nextIdx) => setLightboxState((prev) => ({ ...prev, index: nextIdx }))}
      />
      <TemplatePreviewModal
        template={previewState.template}
        triggerEl={previewState.triggerEl}
        onClose={() => setPreviewState({ template: null, triggerEl: null })}
        onGetTemplate={handleSelectTemplateForOrder}
      />
      <BackToTopButton />
    </div>
  );
}
