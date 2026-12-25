import { useNavigate } from 'react-router-dom'
import { FREE_ACCESS_MODE, SHOW_BILLING_UI } from '../config/features'

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: '2.5rem' }}>
    <h2 style={{
      fontSize: 'var(--text-lg)',
      fontWeight: 700,
      color: 'var(--color-text)',
      marginBottom: '0.75rem',
      fontFamily: 'var(--font-display)',
    }}>{title}</h2>
    <div style={{
      color: 'var(--color-text-muted)',
      fontSize: 'var(--text-sm)',
      lineHeight: 1.8,
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    }}>{children}</div>
  </div>
)

const P = ({ children }: { children: React.ReactNode }) => (
  <p style={{ margin: 0 }}>{children}</p>
)

const Li = ({ children }: { children: React.ReactNode }) => (
  <li style={{ marginLeft: '1.25rem', marginBottom: '0.25rem' }}>{children}</li>
)

export default function PrivacyPolicy() {
  const navigate = useNavigate()
  // Keep legal copy in sync with the active experience; the original
  // credit/payment terms return when the paid flags are re-enabled.
  const paidTerms = SHOW_BILLING_UI || !FREE_ACCESS_MODE

  return (
    <div style={{
      minHeight: 'calc(100dvh - 64px)',
      background: 'transparent',
      padding: '3rem 1rem 5rem',
    }}>
      <div style={{ maxWidth: '768px', margin: '0 auto' }}>

        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-primary)',
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
            padding: '0.25rem 0',
            marginBottom: '2rem',
            transition: 'opacity var(--transition-fast)',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Back to Home
        </button>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '1px solid var(--color-border)' }}>
          <h1 style={{
            fontSize: 'var(--text-xl)',
            fontWeight: 800,
            color: 'var(--color-text)',
            fontFamily: 'var(--font-display)',
            marginBottom: '0.5rem',
          }}>Privacy Policy</h1>
          <p style={{ color: 'var(--color-text-faint)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Last updated: December 2026 &nbsp;·&nbsp; Effective immediately upon use of ProblemPool
          </p>
        </div>

        <Section title="1. Introduction">
          <P>
            Welcome to ProblemPool we operated at problempool.tech. This Privacy Policy explains how we collect, use, store, and protect your personal information when you access or use our platform.
          </P>
          <P>
            By using ProblemPool, you agree to the practices described in this policy. If you do not agree, please discontinue use of the platform.
          </P>
        </Section>

        <Section title="2. Information We Collect">
          <P>We collect the following categories of information:</P>
          <P><strong style={{ color: 'var(--color-text)' }}>a) Google Account Information (via OAuth 2.0)</strong></P>
          <P>When you sign in using Google, we receive your name, email address, and profile picture as provided by Google. We do not receive or store your Google password.</P>
          <P><strong style={{ color: 'var(--color-text)' }}>b) User-Submitted Content</strong></P>
          <P>Problem statements, descriptions, domain tags, and any other content you voluntarily submit through the platform are stored in our database hosted on Supabase.</P>
          <P><strong style={{ color: 'var(--color-text)' }}>c) Usage Data</strong></P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>Pages visited and features used</Li>
            {paidTerms
              ? <Li>Credit balance, transactions, and unlock history</Li>
              : <Li>Submitted problems and AI build plans you generate</Li>}
            <Li>Browser type, device type, and approximate location (country/region)</Li>
            <Li>IP address and session timestamps</Li>
            <Li>Error diagnostics such as error messages, stack traces, the page path where an error occurred, and browser/device metadata</Li>
          </ul>
          <P><strong style={{ color: 'var(--color-text)' }}>d) Payment Information</strong></P>
          {SHOW_BILLING_UI ? (
            <P>Payments are processed exclusively by Razorpay. We do not collect, store, or have access to your card number, banking PIN, or any sensitive payment credentials. We only store the transaction ID and credit amount associated with your purchase.</P>
          ) : (
            <P>ProblemPool does not currently process payments or collect payment information. We do not ask for or store card numbers, banking PINs, or other payment credentials. If paid features are introduced in the future, this policy will be updated before any payment information is collected.</P>
          )}
        </Section>

        <Section title="3. How We Use Your Information">
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>To authenticate you and maintain your account session</Li>
            {paidTerms
              ? <Li>To manage your credit balance and process credit transactions</Li>
              : <Li>To manage your account, submissions, and generated build plans</Li>}
            <Li>To display your submitted problems{paidTerms ? ' and unlock history' : ''} in your profile</Li>
            <Li>To send transactional emails (e.g., welcome email, weekly digest) when opted in</Li>
            <Li>To improve platform quality, curate the problem library, and detect abuse</Li>
            <Li>To comply with applicable laws and respond to legal requests</Li>
          </ul>
        </Section>

        <Section title="4. AI Processing of Submitted Problems">
          <P>
            When you submit a problem, the content is sent to Groq's API, which processes it using OpenAI's GPT-OSS open-weight models to validate, score, and refine your submission. Groq may retain API request data in accordance with their own privacy policy.
          </P>
          <P>
            AI-generated MVP build plans (tech stack, 4-week timeline, and solution suggestions) are generated using the same pipeline. These outputs are stored against your account to enable future retrieval.
          </P>
          <P>
            By submitting a problem, you acknowledge and consent to your submitted content being processed by third-party AI infrastructure (Groq, powered by OpenAI's GPT-OSS models).
          </P>
        </Section>

        <Section title={paidTerms ? '5. Credit System & Payments' : '5. Free Access & Payments'}>
          {paidTerms ? (
            <>
              <P>
                ProblemPool operates on a credit-based system. Credits are a non-monetary, non-transferable in-platform utility. You receive 100 free credits upon signup.{SHOW_BILLING_UI ? ' Additional credits can be purchased via Razorpay at the rates displayed on the platform.' : ''}
              </P>
              {SHOW_BILLING_UI && (
                <>
                  <P>
                    All payment transactions are processed by Razorpay and are subject to Razorpay's privacy policy and terms. ProblemPool only receives a webhook confirmation of payment success and the associated credit amount to credit to your account.
                  </P>
                  <P>
                    Credit balances, purchase history, and usage logs are stored securely in our Supabase-hosted database and are associated with your account.
                  </P>
                </>
              )}
              {!SHOW_BILLING_UI && (
                <P>
                  ProblemPool does not currently process payments or collect payment information. Credit balances and usage logs are stored securely in our Supabase-hosted database and are associated with your account.
                </P>
              )}
            </>
          ) : (
            <>
              <P>
                ProblemPool is currently free to use. All published problems and AI build plans are available without credits or payment, and we do not collect payment information.
              </P>
              <P>
                Account activity and usage logs are stored securely in our Supabase-hosted database and are associated with your account.
              </P>
              <P>
                If we introduce paid features in the future, we will update this Privacy Policy before collecting any payment information or processing any payment.
              </P>
            </>
          )}
        </Section>

        <Section title="6. Data Sharing & Third Parties">
          <P>
            We do not sell, rent, or trade your personal data to any third party for marketing or commercial purposes.
          </P>
          <P>We share data only with the following service providers, strictly to operate the platform:</P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li><strong style={{ color: 'var(--color-text)' }}>Supabase</strong> — Database, authentication, and storage infrastructure</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Google OAuth</strong> — Sign-in authentication</Li>
            {SHOW_BILLING_UI && (
              <Li><strong style={{ color: 'var(--color-text)' }}>Razorpay</strong> — Payment processing</Li>
            )}
            <Li><strong style={{ color: 'var(--color-text)' }}>Groq (OpenAI GPT-OSS models)</strong> — AI validation and content generation</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Vercel</strong> — Web hosting, CDN, privacy-friendly analytics, and performance monitoring</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Sentry</strong> — Application error monitoring and diagnostics (error messages and stack traces only; no account identifiers, cookies, form input values, or URL query parameters)</Li>
          </ul>
          <P>
            We may disclose your data if required by law, court order, or a regulatory authority under applicable law.
          </P>
        </Section>

        <Section title="7. Data Retention">
          <P>
            Your account data is retained as long as your account is active. If you wish to delete your account and associated data, please contact us at the email below. We will process deletion requests within 30 days.
          </P>
          <P>
            Anonymised or aggregated usage data that cannot identify you personally may be retained indefinitely for platform analytics. Error diagnostics are retained according to our providers' retention periods and are deleted when no longer needed for debugging.
          </P>
        </Section>

        <Section title="8. Cookies & Local Storage">
          <P>
            ProblemPool may use browser local storage and session cookies to maintain your login state, theme preference, and session data. We do not use third-party tracking cookies or advertising cookies.
          </P>
          <P>
            We use privacy-friendly, cookieless analytics (Vercel Web Analytics and Speed Insights) and error monitoring (Sentry). These tools are configured not to collect account identifiers, cookies, form input values, or URL query parameters; analytics events only record page paths and aggregate product actions.
          </P>
        </Section>

        <Section title="9. Your Rights Under Applicable Data Protection Laws">
          <P>
            Under applicable data protection and privacy laws in your jurisdiction, you have the following rights:
          </P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li><strong style={{ color: 'var(--color-text)' }}>Right to Access:</strong> You may request a summary of the personal data we hold about you.</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Right to Correction:</strong> You may request correction of inaccurate personal data.</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Right to Withdrawal of Consent:</strong> You may withdraw consent for data processing at any time, subject to applicable legal obligations. Withdrawal may affect your ability to use the platform.</Li>
            <Li><strong style={{ color: 'var(--color-text)' }}>Right to Grievance Redressal:</strong> You may raise a grievance with our contact email, and we will respond within 30 days.</Li>
          </ul>
          <P>
            ProblemPool complies with applicable data protection laws and will update this policy as regulations evolve.
          </P>
        </Section>

        <Section title="10. Security">
          <P>
            We implement reasonable technical and organisational measures to protect your data, including HTTPS encryption, row-level security on our database, and access controls. However, no system is completely secure, and we cannot guarantee absolute security.
          </P>
        </Section>

        <Section title="11. Children's Privacy">
          <P>
            ProblemPool is intended for users who are 18 years of age or older, or minors using the platform with the consent and supervision of a parent or legal guardian. We do not knowingly collect personal data from children under 13 without guardian consent.
          </P>
        </Section>

        <Section title="12. Changes to This Policy">
          <P>
            We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated "Last updated" date. Continued use of the platform after changes constitutes your acceptance of the revised policy.
          </P>
        </Section>

        <Section title="13. Contact Us">
          <P>
            For any privacy-related questions, data requests, or grievances, please contact us at:
          </P>
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            display: 'inline-block',
          }}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>mohammedyousuf8505@gmail.com</span>
          </div>
          <P>We aim to respond to all privacy-related queries within 30 days.</P>
        </Section>

      </div>
    </div>
  )
}