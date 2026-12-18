// src/components/Legal/Legal.jsx
import React from "react";
import { SITE_CONFIG } from "../../data/siteConfig";

export default function Legal() {
  return (
    <section id="legal-policies" className="legal-section scroll-margin-nav" aria-labelledby="legal-heading">
      <div className="legal-container">
        <header>
          <p className="legal-eyebrow">LEGAL</p>
          <h2 id="legal-heading" className="legal-main-heading text-3xl sm:text-4xl">
            POLICIES &amp; TERMS
          </h2>
          <p className="legal-intro">
            Clear terms for how we work with you, how we handle your information, and how refunds work.
          </p>
          <p className="legal-updated">Last updated: 4 December 2026</p>
        </header>

        <nav className="legal-anchor-nav" aria-label="Legal policies navigation">
          <a href="#privacy" className="legal-anchor-link">
            Privacy Policy
          </a>
          <span className="legal-anchor-sep" aria-hidden="true">
            ·
          </span>
          <a href="#terms" className="legal-anchor-link">
            Terms &amp; Conditions
          </a>
          <span className="legal-anchor-sep" aria-hidden="true">
            ·
          </span>
          <a href="#refund" className="legal-anchor-link">
            Refund Policy
          </a>
        </nav>

        <article id="privacy" className="legal-block" aria-labelledby="privacy-heading">
          <h3 id="privacy-heading" className="legal-block-heading text-2xl sm:text-3xl">
            Privacy Policy
          </h3>
          <p className="legal-block-body">
            We collect only what we need to deliver your order: your name, email address, channel URL, and any files you send us. We use this information to create your thumbnails, communicate about your project, and process payments. We do not sell your personal information. We share it only with service providers that help us run the business, such as payment and hosting providers, and only as needed for those services. To request access, a correction, or deletion of your data, contact{" "}
            <a className="legal-email-link" href={`mailto:${SITE_CONFIG.social.email}`}>
              {SITE_CONFIG.social.email}
            </a>
            .
          </p>
        </article>

        <hr className="legal-divider" aria-hidden="true" />

        <article id="terms" className="legal-block" aria-labelledby="terms-heading">
          <h3 id="terms-heading" className="legal-block-heading text-2xl sm:text-3xl">
            Terms &amp; Conditions
          </h3>
          <p className="legal-block-body">
            By placing an order, you agree to these terms. When full payment is received, you receive a licence to use the delivered thumbnail graphics on your own channels and content. Design source files and reusable templates remain the property of NCS unless your package states otherwise. Revisions are provided according to your package and must relate to the agreed brief. Ready-made templates may be customised for your own use but may not be resold or redistributed.
          </p>
        </article>

        <hr className="legal-divider" aria-hidden="true" />

        <article id="refund" className="legal-block" aria-labelledby="refund-heading">
          <h3 id="refund-heading" className="legal-block-heading text-2xl sm:text-3xl">
            Refund Policy
          </h3>
          <p className="legal-block-body">
            Refund requests made before design production begins are eligible for a full refund. After initial concepts are delivered, revisions are provided according to your package limits instead of a refund. Full refunds are not available after final files have been delivered. Monthly partnerships can be cancelled at any time before the next billing date. The current billing period is not refunded. To request a refund, contact{" "}
            <a className="legal-email-link" href={`mailto:${SITE_CONFIG.social.email}`}>
              {SITE_CONFIG.social.email}
            </a>
            .
          </p>
        </article>
      </div>
    </section>
  );
}
