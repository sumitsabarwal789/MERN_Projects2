import { DocPage } from "../components/layout/Page";

const PrivacyPolicy = () => {
  return (
    <DocPage
      eyebrow="Legal"
      title="Privacy Policy"
      description={<>Last Updated: February 8, 2025</>}
    >
        <p>
          Welcome to <strong>DocBook</strong>! Your privacy is important to us.
          This Privacy Policy explains how we collect, use, disclose, and
          protect your personal information when you use our platform to book
          doctor appointments and consult with doctors online.
        </p>

        <h2>
          1. Information We Collect
        </h2>
        <h3>a) Personal Information</h3>
        <ul>
          <li>Name, email address, phone number</li>
          <li>Date of birth, gender</li>
          <li>
            Payment details (processed securely by third-party payment gateways)
          </li>
        </ul>

        <h3>b) Health-Related Information</h3>
        <ul>
          <li>Medical history, symptoms, and consultation details</li>
          <li>
            Prescriptions or treatment recommendations shared during
            consultations
          </li>
        </ul>

        <h3>c) Technical Information</h3>
        <ul>
          <li>IP address, device details, and browser type</li>
          <li>
            Usage data, including pages visited and interactions with the
            platform
          </li>
          <li>Cookies and tracking technologies</li>
        </ul>

        <h2>
          2. How We Use Your Information
        </h2>
        <ul>
          <li>
            Provide doctor appointment booking and online consultation services
          </li>
          <li>Facilitate communication between you and healthcare providers</li>
          <li>Process payments and manage billing</li>
          <li>Improve and personalize user experience</li>
          <li>Ensure security and prevent fraud</li>
          <li>Comply with legal and regulatory obligations</li>
        </ul>

        <h2>
          3. Data Sharing & Disclosure
        </h2>
        <p>
          We do <strong>not</strong> sell your data. However, we may share your
          information in the following cases:
        </p>
        <ul>
          <li>
            <strong>With Healthcare Providers:</strong> To facilitate
            consultations and medical services
          </li>
          <li>
            <strong>With Payment Processors:</strong> To securely process
            transactions
          </li>
          <li>
            <strong>With Legal Authorities:</strong> If required by law or to
            enforce our terms
          </li>
          <li>
            <strong>With Service Providers:</strong> For analytics, cloud
            storage, and platform security
          </li>
        </ul>

        <h2>4. Data Security</h2>
        <p>
          We implement industry-standard security measures to protect your data
          from unauthorized access, alteration, or disclosure, including:
        </p>
        <ul>
          <li>Encrypted storage and transmission of sensitive data</li>
          <li>Access controls and authentication mechanisms</li>
          <li>Regular security audits and vulnerability assessments</li>
        </ul>

        <h2>5. Your Rights & Choices</h2>
        <p>
          Depending on your location, you may have the following rights
          regarding your data:
        </p>
        <ul>
          <li>
            <strong>Access & Correction:</strong> Request a copy of your
            personal data or correct inaccurate information
          </li>
          <li>
            <strong>Deletion:</strong> Request deletion of your account and
            personal data
          </li>
          <li>
            <strong>Opt-Out:</strong> Disable non-essential cookies and
            unsubscribe from marketing communications
          </li>
        </ul>

        <h2>6. Data Retention</h2>
        <p>
          We retain your data for as long as necessary to provide our services
          and comply with legal requirements.
        </p>

        <h2>
          7. Cookies & Tracking Technologies
        </h2>
        <p>
          We use cookies to enhance your experience. You can manage your cookie
          preferences through your browser settings.
        </p>

        <h2>8. Third-Party Links</h2>
        <p>
          DocBook may contain links to third-party websites. We are not
          responsible for their privacy practices.
        </p>

        <h2>
          9. Changes to This Privacy Policy
        </h2>
        <p>
          We may update this Privacy Policy from time to time. We will notify
          you of significant changes via email or on our platform.
        </p>

        <h2>10. Contact Us</h2>
        <p>
          For any privacy-related inquiries, please contact us at:
        </p>
        <p>
          Email:{" "}
          <a href="mailto:privacy@docbook.com">
            privacy@docbook.com
          </a>
        </p>
        <p>Address: [Your Company Address]</p>
    </DocPage>
  );
};

export default PrivacyPolicy;
