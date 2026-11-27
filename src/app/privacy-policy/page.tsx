import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy", description: "How .WORKS collects and uses enquiry information.", alternates: { canonical: "/privacy-policy" } };
export default function Privacy() {
  return (<article className="prose"><h1>Privacy <em>Policy</em></h1>
    <p><strong>Draft for review:</strong> this is starter text, not legal advice. Have it checked before launch.</p>
    <h2>What we collect</h2><p>When you submit the contact form we store your name, email, optional phone number, service interest, message, and the IP address used to send it (for spam prevention).</p>
    <h2>How we use it</h2><p>To reply to your enquiry, send you a confirmation email, and keep a record of correspondence. We do not sell your data.</p>
    <h2>Service providers</h2><p>Emails are sent through a transactional email provider. Data is stored in a managed MySQL database.</p>
    <h2>Retention and your rights</h2><p>Contact us at the email on the contact page to access or delete your enquiry.</p></article>);
}
