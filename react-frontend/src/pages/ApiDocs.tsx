import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCode,
  faBook,
  faServer,
  faDownload,
  faExternalLinkAlt,
  faCheckCircle,
  faRobot
} from '@fortawesome/free-solid-svg-icons';
import '../styles/th-system.css';
import '../styles/th-doc.css';

const ApiDocs: React.FC = () => {
  return (
    <div id="api-docs-page" className="th-scope th-doc" style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto' }}>
      <Helmet>
        <title>API Documentation &amp; Developer Resources — TypingHub</title>
        <meta
          name="description"
          content="Official TypingHub REST API documentation and OpenAPI 3.0 specifications for AI agents and developers. Access courses, exam guides, and typing metrics programmatically."
        />
        <link rel="canonical" href="https://typinghub.in/docs" />
      </Helmet>

      {/* Header */}
      <section className="doc-section doc-head is-centered" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '999px', background: '#eff6ff', color: '#2563eb', fontWeight: '700', fontSize: '13px', marginBottom: '16px' }}>
          <FontAwesomeIcon icon={faCode} aria-hidden="true" />
          DEVELOPER PLATFORM &amp; API
        </div>
        <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#0f172a', marginBottom: '16px' }}>
          TypingHub Developer &amp; Agent API
        </h1>
        <p className="doc-head-lead" style={{ fontSize: '18px', color: '#64748b', maxWidth: '700px', margin: '0 auto 24px' }}>
          Official machine-readable specifications, OpenAPI schemas, and REST endpoints for integrating TypingHub typing tests, courses, and scorecards.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a
            href="/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px', background: '#2563eb', color: '#fff', textDecoration: 'none', fontWeight: '600' }}
          >
            <FontAwesomeIcon icon={faDownload} aria-hidden="true" />
            OpenAPI Spec (JSON)
          </a>
          <a
            href="/api/openapi.yaml"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px', background: '#f8fafc', color: '#1e293b', border: '1px solid #cbd5e1', textDecoration: 'none', fontWeight: '600' }}
          >
            <FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
            OpenAPI Spec (YAML)
          </a>
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px', background: '#f8fafc', color: '#1e293b', border: '1px solid #cbd5e1', textDecoration: 'none', fontWeight: '600' }}
          >
            <FontAwesomeIcon icon={faRobot} aria-hidden="true" />
            LLM Agent Guide
          </a>
        </div>
      </section>

      {/* Specifications Summary */}
      <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '16px', color: '#0f172a' }}>
          Machine-Readable Specifications
        </h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '12px' }}>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' }}>
            <FontAwesomeIcon icon={faCheckCircle} color="#16a34a" />
            <strong>OpenAPI 3.0.3 (JSON):</strong> <a href="/openapi.json" style={{ color: '#2563eb' }}>https://typinghub.in/openapi.json</a>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' }}>
            <FontAwesomeIcon icon={faCheckCircle} color="#16a34a" />
            <strong>OpenAPI 3.0.3 (YAML):</strong> <a href="/api/openapi.yaml" style={{ color: '#2563eb' }}>https://typinghub.in/api/openapi.yaml</a>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' }}>
            <FontAwesomeIcon icon={faCheckCircle} color="#16a34a" />
            <strong>RFC 9727 API Catalog:</strong> <a href="/.well-known/api-catalog" style={{ color: '#2563eb' }}>https://typinghub.in/.well-known/api-catalog</a>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' }}>
            <FontAwesomeIcon icon={faCheckCircle} color="#16a34a" />
            <strong>Agent Instructions:</strong> <a href="/llms.txt" style={{ color: '#2563eb' }}>https://typinghub.in/llms.txt</a>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' }}>
            <FontAwesomeIcon icon={faCheckCircle} color="#16a34a" />
            <strong>Pricing Specification:</strong> <a href="/pricing.md" style={{ color: '#2563eb' }}>https://typinghub.in/pricing.md</a>
          </li>
        </ul>
      </section>

      {/* Core Endpoints */}
      <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '20px', color: '#0f172a' }}>
          Core REST API Endpoints
        </h2>

        {/* Endpoint 1 */}
        <div style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{ background: '#dcfce7', color: '#166534', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', fontSize: '12px' }}>GET</span>
            <code style={{ fontSize: '16px', fontWeight: '600' }}>/api/courses</code>
          </div>
          <p style={{ color: '#475569', fontSize: '14px', marginBottom: '8px' }}>
            List all available government typing exam mock courses and touch typing learning modules.
          </p>
          <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto' }}>
            curl -s https://typinghub.in/api/courses
          </pre>
        </div>

        {/* Endpoint 2 */}
        <div style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{ background: '#dcfce7', color: '#166534', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', fontSize: '12px' }}>GET</span>
            <code style={{ fontSize: '16px', fontWeight: '600' }}>/api/courses/:courseId</code>
          </div>
          <p style={{ color: '#475569', fontSize: '14px', marginBottom: '8px' }}>
            Retrieve details, pricing, syllabus, and exam rules for a specific course (e.g. <code>ssc-cgl</code>, <code>rrb-ntpc</code>).
          </p>
          <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto' }}>
            curl -s https://typinghub.in/api/courses/ssc-cgl
          </pre>
        </div>

        {/* Endpoint 3 */}
        <div style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{ background: '#dcfce7', color: '#166534', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', fontSize: '12px' }}>GET</span>
            <code style={{ fontSize: '16px', fontWeight: '600' }}>/api/blogs</code>
          </div>
          <p style={{ color: '#475569', fontSize: '14px', marginBottom: '8px' }}>
            List published typing exam preparation guides, speed improvement tips, and keyboard ergonomics tutorials.
          </p>
          <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto' }}>
            curl -s "https://typinghub.in/api/blogs?limit=10"
          </pre>
        </div>

        {/* Endpoint 4 */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{ background: '#dbeafe', color: '#1e40af', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', fontSize: '12px' }}>POST</span>
            <code style={{ fontSize: '16px', fontWeight: '600' }}>/api/contact</code>
          </div>
          <p style={{ color: '#475569', fontSize: '14px', marginBottom: '8px' }}>
            Submit user feedback or technical support inquiries. Requires multipart/form-data with <code>name</code>, <code>email</code>, <code>subject</code>, and <code>message</code>.
          </p>
        </div>
      </section>

      {/* Content Negotiation / acceptmarkdown.com */}
      <section style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px', color: '#0f172a' }}>
          AI Agent Content Negotiation (acceptmarkdown.com)
        </h2>
        <p style={{ color: '#475569', fontSize: '14px', lineHeight: 1.6, marginBottom: '12px' }}>
          TypingHub fully supports standard HTTP content negotiation for AI agents. Send header <code>Accept: text/markdown</code> with your request to receive a clean, token-efficient Markdown representation instead of HTML:
        </p>
        <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto' }}>
          curl -s -H "Accept: text/markdown" https://typinghub.in/
        </pre>
      </section>
    </div>
  );
};

export default ApiDocs;
