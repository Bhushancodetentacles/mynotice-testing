

export default function PrivacyPolicy() {
  const sections = [
    {
      title: "1. INTRODUCTION",
      content: "This Privacy Policy governs the collection, processing, storage, use, disclosure, and protection of personal data by My Notice Track (“Platform”, “Service”, “we”, “us”, “our”). The Platform operates as a technology-enabled statutory notice monitoring and alert system designed to assist users in tracking notices published on designated government portals, presently limited to the Income Tax and Goods and Services Tax portals of the Government of India.\n\nBy accessing, registering, subscribing, submitting credentials, or using the Platform in any manner, the User acknowledges that they have read, understood, and agreed to this Privacy Policy."
    },
    {
      title: "2. LEGAL BASIS AND REGULATORY COMPLIANCE",
      content: "Personal data is processed in accordance with the Information Technology Act, 2000, the Digital Personal Data Protection Act, 2023, and applicable rules framed thereunder. Processing is undertaken on the basis of voluntary consent, contractual necessity, legitimate business interests, and compliance with legal obligations."
    },
    {
      title: "3. NATURE AND LIMITED CHARACTER OF SERVICE",
      content: "My Notice Track operates strictly as a monitoring and alert facilitation platform. The Service is limited to technological detection of statutory notices appearing on specified government portals based on credentials or identifiers voluntarily provided by the User, and transmission of alert notifications to the User via registered email and/or WhatsApp.\n\nThe Platform does not control, influence, modify, prevent, or delay issuance of any notice by government authorities. The Platform does not guarantee real-time detection, uninterrupted availability, or prevention of penalties. Monitoring remains dependent upon portal accessibility, authentication mechanisms, and system availability of external government infrastructure.\n\nThe Service does not replace independent statutory vigilance or professional compliance responsibility."
    },
    {
      title: "4. INFORMATION COLLECTED",
      content: "The Platform may collect personal information including name, email address, mobile number, PAN, GSTIN, business details, subscription details, communication records, technical usage data, device information, access logs, and payment transaction references.\n\nWhere monitoring functionality requires portal access, login credentials may be collected and stored in encrypted form solely for automated monitoring purposes."
    },
    {
      title: "5. PURPOSE OF DATA PROCESSING",
      content: "Personal data is processed for the purpose of account creation, subscription management, portal monitoring, detection of notices, transmission of alerts, customer communication, consultation scheduling, billing, internal record-keeping, service improvement, cybersecurity monitoring, and regulatory compliance.\n\nPersonal data shall not be sold, rented, or commercially traded."
    },
    {
      title: "6. ALERT TRANSMISSION AND USER RESPONSIBILITY",
      content: "Upon detection of a notice appearing on the monitored portal, the Platform transmits an informational alert to the User via registered communication channels. Such alerts are automated notifications and do not constitute legal advice, compliance confirmation, statutory representation, or professional opinion.\n\nThe User remains solely responsible for independently accessing the official portal, verifying notice content, reviewing statutory deadlines, and taking appropriate action within prescribed timelines.\n\nFailure to review alerts or access the portal does not transfer statutory responsibility to the Platform."
    },
    {
      title: "7. CONSULTATION AND PROFESSIONAL SERVICES",
      content: "Users may voluntarily book consultation services after receiving alerts. Consultation services are advisory in nature and are based entirely on documents and information shared by the User.\n\nConsultation does not automatically include drafting, filing, submission, representation, or litigation services.\n\nIf the User opts for drafting of replies, filing before authorities, rectifications, appeals, or representation services, such services shall be governed by a separate professional engagement and shall be charged at actual professional fees as agreed. Subscription fees for monitoring do not include professional representation unless expressly contracted in writing."
    },
    {
      title: "8. DATA SECURITY AND ENCRYPTION",
      content: "The Platform implements commercially reasonable technical and organisational safeguards including encryption protocols, restricted access control, firewall protection, access logging, and security monitoring.\n\nCredential information is stored in encrypted format and access is limited to authorised system processes. Despite reasonable safeguards, no digital system can guarantee absolute immunity from cyber threats, and Users acknowledge inherent cybersecurity risks associated with online platforms."
    },
    {
      title: "9. DATA RETENTION",
      content: "Personal data is retained for the duration of active subscription and for a reasonable period thereafter for audit, compliance, dispute resolution, or statutory obligations. Data may be retained longer where required under applicable law.\n\nUpon lawful request for deletion, data shall be erased unless retention is required by legal or regulatory obligation."
    },
    {
      title: "10. DATA SHARING AND DISCLOSURE",
      content: "Personal data may be disclosed to authorised service providers including cloud hosting providers, payment gateways, messaging service providers, and compliance vendors solely for operational purposes.\n\nData may also be disclosed where required by court order, statutory authority, regulatory directive, or lawful investigation.\n\nThe Platform does not share personal data for third-party marketing purposes."
    },
    {
      title: "11. LIMITATION OF LIABILITY",
      content: "To the maximum extent permitted under applicable law, My Notice Track shall not be liable for statutory penalties, interest, enforcement actions, attachment proceedings, business interruption, reputational harm, or consequential damages arising from missed notices, portal downtime, credential issues, regulatory changes, or user inaction.\n\nThe aggregate liability of the Platform shall not exceed the subscription fees paid by the User during the preceding twelve months."
    },
    {
      title: "12. USER RIGHTS",
      content: "Subject to applicable law, Users may request access, correction, or deletion of personal data, withdraw consent, or raise grievances regarding data processing practices. Withdrawal of consent may result in suspension or termination of monitoring services."
    },
    {
      title: "13. THIRD-PARTY LINKS",
      content: "The Platform may provide links to external websites, including government portals and payment gateways. My Notice Track is not responsible for the privacy practices, content, or security standards of such third-party platforms."
    },
    {
      title: "14. CROSS-BORDER DATA TRANSFER",
      content: "Data may be processed or stored on secure cloud infrastructure that may be located outside India. Such transfers shall be undertaken in compliance with applicable legal safeguards."
    },
    {
      title: "15. CHILDREN’S DATA",
      content: "The Platform is not intended for individuals under eighteen years of age. We do not knowingly collect personal data from minors."
    },
    {
      title: "16. GRIEVANCE OFFICER",
      content: "In accordance with applicable law, grievances regarding data protection may be addressed to:\n\nGrievance Officer\nMy Notice Track\nEmail: privacy@mynoticetrack.com\nAddress: Pune, Maharashtra, India\n\nThe Platform shall endeavour to respond within timelines prescribed under applicable law."
    },
    {
      title: "17. POLICY UPDATES",
      content: "This Privacy Policy may be amended from time to time. Updated versions shall be published on the Platform. Continued use of the Service after such publication constitutes acceptance of the revised Policy."
    }
  ];

  return (
    <div className="min-h-screen bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <header className="mb-8 flex justify-between items-start">
          <h1 className="text-4xl font-bold text-black uppercase tracking-tight">PRIVACY POLICY</h1>
          {/* <p className="text-gray-500 text-sm">Last updated: March 5, 2026</p> */}
          <section>
            <p className="font-bold text-black mb-2">My Notice Track</p>
            <p className="text-gray-600 space-y-1 text-sm">
              Effective Date: March 5, 2026<br />
              Last Updated: March 5, 2026
            </p>
          </section>
        </header>

        <main className="space-y-12">


          {sections.map((section, idx) => (
            <section key={idx}>
              <h2 className="text-lg font-bold text-black mb-4 uppercase tracking-wide">
                {section.title}
              </h2>
              <div className="text-slate-700 leading-relaxed whitespace-pre-line">
                {section.content}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
