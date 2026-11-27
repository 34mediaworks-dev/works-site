import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms of Use", description: "Terms of use for the .WORKS website.", alternates: { canonical: "/terms" } };
export default function Terms() {
  return (<article className="prose"><h1>Terms of <em>Use</em></h1>
    <p><strong>Draft for review:</strong> starter text, not legal advice.</p>
    <h2>Content</h2><p>All photographs, films and written content on this site belong to Yogeshwar R / .WORKS or the respective clients and may not be reused without written permission.</p>
    <h2>Enquiries</h2><p>Submitting an enquiry does not create a contract. Project terms are agreed in writing separately.</p>
    <h2>Liability</h2><p>The site is provided as-is, without warranties.</p></article>);
}
