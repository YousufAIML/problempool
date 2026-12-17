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

export default function TermsOfService() {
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
          }}>Terms of Service</h1>
          <p style={{ color: 'var(--color-text-faint)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Last updated: December 2026 &nbsp;·&nbsp; Please read these terms carefully before using ProblemPool
          </p>
        </div>

        <Section title="1. Acceptance of Terms">
          <P>
            By accessing or using ProblemPool (available at problempool.tech), you agree to be bound by these Terms of Service ("Terms") and our Privacy Policy. If you do not agree to these Terms, you must not use the platform.
          </P>
          <P>
            These Terms constitute a legally binding agreement between you and ProblemPool. We reserve the right to update these Terms at any time. Continued use after changes are posted constitutes acceptance of the revised Terms.
          </P>
        </Section>

        <Section title="2. Eligibility">
          <P>To use ProblemPool, you must meet the following eligibility criteria:</P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>You must be at least 18 years of age; or</Li>
            <Li>If you are a minor (under 18), you must have the explicit consent and active supervision of a parent or legal guardian who agrees to these Terms on your behalf.</Li>
            <Li>You must have the legal capacity to enter into binding agreements under applicable law.</Li>
            <Li>You must not be barred from using online services under applicable law.</Li>
          </ul>
          <P>
            By creating an account, you represent and warrant that you meet all eligibility requirements above.
          </P>
        </Section>

        <Section title="3. Account Registration">
          <P>
            ProblemPool uses Google OAuth 2.0 for authentication. You are responsible for maintaining the security of your Google account and all activities that occur under your ProblemPool account. Notify us immediately at mohammedyousuf8505@gmail.com if you suspect unauthorised access to your account.
          </P>
          <P>
            You may not create accounts using automated methods, share your account with others, or use the platform to impersonate any person or entity.
          </P>
        </Section>

        {paidTerms ? (
          <>
            <Section title="4. Credit System">
              <P>ProblemPool operates on a credit-based access system. The following rules govern credits:</P>
              <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
                <Li>New users receive 100 free credits upon successful account creation.</Li>
                <Li>Unlocking a problem from the library costs 10 credits.</Li>
                <Li>Viewing a problem title costs 15 credits.</Li>
                <Li>Submitting a problem that passes AI validation and is approved by moderators earns you 5 credits.</Li>
                {SHOW_BILLING_UI && (
                  <Li>Credits can be purchased via Razorpay at the rates displayed on the platform (subject to change).</Li>
                )}
                <Li>Credits are non-monetary, non-transferable between accounts, and have no cash value.</Li>
                <Li>Credits do not expire but may be forfeited if your account is suspended or terminated due to a violation of these Terms.</Li>
              </ul>
            </Section>

            <Section title="5. Payments & No-Refund Policy">
              {SHOW_BILLING_UI ? (
                <>
                  <P>
                    All credit purchases are processed by Razorpay and are subject to their payment terms. By making a purchase, you authorise the charge to your selected payment method.
                  </P>
                  <P>
                    <strong style={{ color: 'var(--color-text)' }}>All credit purchases are final and non-refundable.</strong> Once credits are added to your account following a successful payment, no refunds will be issued, regardless of whether the credits have been used. This policy applies to all paid plans.
                  </P>
                  <P>
                    If a payment is made but credits are not added to your account due to a technical error, please contact us within 7 days at mohammedyousuf8505@gmail.com with your transaction ID and we will investigate and resolve the issue.
                  </P>
                  <P>
                    ProblemPool is not responsible for fees charged by your bank, payment provider, or card issuer in connection with any transaction.
                  </P>
                </>
              ) : (
                <P>
                  ProblemPool does not currently process payments or collect payment information. Credits are provided through the free signup allocation and approved submissions only.
                </P>
              )}
            </Section>
          </>
        ) : (
          <>
            <Section title="4. Free Access">
              <P>
                ProblemPool is currently free to use. You do not need credits, a subscription, or a paid plan to browse the library, read problem details, or generate AI build plans.
              </P>
              <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
                <Li>All published problems and AI build plans are available without payment.</Li>
                <Li>Creating an account with Google is free and lets you submit problems and track your submissions.</Li>
                <Li>We may introduce paid features in the future. If we do, we will update these Terms and clearly disclose any pricing before charges apply.</Li>
              </ul>
            </Section>

            <Section title="5. Payments">
              <P>
                ProblemPool is currently free to use. We do not charge for access to the platform and do not collect payment information.
              </P>
              <P>
                If paid features are introduced in the future, payment terms, pricing, and refund policies will be posted on the platform before any charges apply.
              </P>
            </Section>
          </>
        )}

        <Section title="6. User-Submitted Content">
          <P><strong style={{ color: 'var(--color-text)' }}>Ownership:</strong> You retain ownership of any problem statements, descriptions, or other original content ("User Content") that you submit to ProblemPool.</P>
          <P><strong style={{ color: 'var(--color-text)' }}>Licence to ProblemPool:</strong> By submitting User Content, you grant ProblemPool a non-exclusive, royalty-free, worldwide, irrevocable licence to store, display, modify, curate, and use your submission within the platform and for platform-related purposes (such as AI processing, moderation, and building the public problem library).</P>
          <P><strong style={{ color: 'var(--color-text)' }}>Your Representations:</strong> By submitting content, you represent that:</P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>The content is original or you have the right to submit it.</Li>
            <Li>It does not infringe any third-party intellectual property rights.</Li>
            <Li>It does not contain confidential, proprietary, or trade-secret information belonging to any organisation.</Li>
            <Li>It is not false, misleading, defamatory, obscene, or harmful.</Li>
          </ul>
        </Section>

        <Section title="7. Platform Right to Reject or Remove Submissions">
          <P>ProblemPool reserves the right, at its sole discretion, to reject, remove, or decline to publish any submitted problem that:</P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>Fails AI-based validation (e.g., insufficient feasibility, clarity, or originality)</Li>
            <Li>Contains vulgar, offensive, discriminatory, or hateful language</Li>
            <Li>Is spam, duplicate, or clearly non-genuine</Li>
            <Li>Violates any applicable law or third-party rights</Li>
            <Li>Is outside the scope of the platform's 9 supported domains</Li>
            <Li>Is flagged during manual moderation as inappropriate</Li>
          </ul>
          <P>
            {paidTerms
              ? 'Rejection of a submission does not entitle the user to a credit refund unless the rejection was caused by a verified platform error.'
              : 'Rejection of a submission does not entitle the user to any compensation.'}
          </P>
        </Section>

        <Section title="8. AI-Generated Content Disclaimer">
          <P>
            ProblemPool uses AI (Groq API, powered by OpenAI's GPT-OSS open-weight models) to validate problems and generate MVP build plans, including suggested tech stacks, 4-week development timelines, and solution approaches.
          </P>
          <P>
            <strong style={{ color: 'var(--color-text)' }}>All AI-generated content is provided for informational and ideation purposes only.</strong> It does not constitute professional technical, legal, financial, or business advice. Build plans are suggestions generated by a language model and should not be followed without independent validation by qualified professionals.
          </P>
          <P>
            ProblemPool makes no warranties regarding the accuracy, completeness, fitness for purpose, or commercial viability of any AI-generated output. You use such content entirely at your own risk.
          </P>
        </Section>

        <Section title="9. Prohibited Conduct">
          <P>You agree not to:</P>
          <ul style={{ margin: 0, paddingLeft: '0.25rem', listStyle: 'disc' }}>
            <Li>Use the platform to submit spam, phishing content, or harmful material</Li>
            <Li>Attempt to reverse-engineer, scrape, or exploit the platform or its APIs</Li>
            <Li>Use automated bots or scripts to interact with the platform</Li>
            <Li>
              {paidTerms
                ? 'Circumvent the credit system through exploits, chargebacks, or fraudulent means'
                : 'Circumvent access controls, rate limits, or usage restrictions through exploits or fraudulent means'}
            </Li>
            <Li>Harass, impersonate, or harm other users</Li>
            <Li>Violate any applicable law, including IT, data protection, and intellectual property laws</Li>
          </ul>
          <P>
            Violation of these prohibitions may result in immediate account suspension or termination without notice or refund.
          </P>
        </Section>

        <Section title="10. Intellectual Property">
          <P>
            All platform design, code, branding, curated problem library content, and AI-generated build plans produced by ProblemPool are the intellectual property of ProblemPool and its operators. You may not reproduce, copy, sell, or redistribute any part of the platform without explicit written permission.
          </P>
        </Section>

        <Section title="11. Disclaimer of Warranties">
          <P>
            ProblemPool is provided on an "as is" and "as available" basis without warranties of any kind, either express or implied, including but not limited to merchantability, fitness for a particular purpose, or non-infringement. We do not warrant that the platform will be uninterrupted, error-free, or free of viruses.
          </P>
        </Section>

        <Section title="12. Limitation of Liability">
          <P>
            To the maximum extent permitted by applicable law, ProblemPool and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use the platform, including loss of {paidTerms ? 'credits, ' : ''}data, or business opportunity.
          </P>
          <P>
            Our total liability to you for any claim arising out of your use of ProblemPool shall not exceed the total amount you have paid to us in the 3 months preceding the claim.
          </P>
        </Section>

        <Section title="13. Termination">
          <P>
            You may stop using the platform at any time. We reserve the right to suspend or terminate your account at our sole discretion, with or without notice, if you violate these Terms or engage in conduct that we reasonably believe is harmful to the platform or other users.
          </P>
          <P>
            Upon termination, your right to use the platform ceases{paidTerms ? ' and any unused credits are forfeited' : ''}. Sections 6, 8, 10, 11, 12, and 14 survive termination.
          </P>
        </Section>

        <Section title="14. Governing Law & Dispute Resolution">
          <P>
            These Terms are governed by and construed in accordance with applicable laws, without regard to conflict-of-law principles. Any dispute arising from or relating to these Terms or your use of ProblemPool shall be subject to the exclusive jurisdiction of the competent courts at the operator's principal place of business.
          </P>
          <P>
            We encourage you to contact us first to resolve any dispute informally before initiating formal proceedings.
          </P>
        </Section>

        <Section title="15. Contact Us">
          <P>
            For questions about these Terms, platform concerns, or any legal notices, please contact us at:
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
          <P>We aim to respond to all queries within 5–7 business days.</P>
        </Section>

      </div>
    </div>
  )
}