import { LegalPolicyPage } from "@/components/legal/LegalPolicyPage";

export default function SellerAgreementPage(): React.JSX.Element {
  return <LegalPolicyPage policyId="sellerAgreement" eyebrow="Independent Studio terms" title="Seller Agreement">
    <p>Each Studio is responsible for accurate listings, lawful materials, realistic production timelines, declared product value, secure courier-ready packaging and the product matching the approved specification.</p>
    <p>Sidra may provide staged production funding only after verified buyer payment. Ready-stock orders normally receive no production advance. Made-to-order funding may be released for material cost, then making cost after evidence, while profit is released only after delivery and the configured dispute window.</p>
    <p>For new orders, the platform commission is calculated on the product selling subtotal after seller discounts, before making or fulfilment costs, excluding separately charged delivery. The Free plan charges 12%; paid plans use the approved rate. The active plan, rate and commission amount are recorded on the order. Existing orders retain their recorded terms.</p>
    <p>If a Studio defaults, submits false costing, fails to fulfil or causes a valid refund, Sidra may recover amounts from future settlements, record a negative balance, pause selected new-business features after notice, or require repayment. Existing customer support and active-order obligations remain accessible.</p>
  </LegalPolicyPage>;
}
