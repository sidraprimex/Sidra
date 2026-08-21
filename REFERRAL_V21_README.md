# Sidra Academy + Seller Referral V2.1

Apply this **after Academy V2** and before the final production build.

Connected lifecycle uses the existing real seller onboarding statuses:
- pending/uploading/moreInfoRequested/onHold -> Registration
- approved -> Approved
- paymentSubmitted -> Payment review
- provisioned -> Completed
- rejected/submissionFailed -> Rejected

Commission rules:
- Academy: current Academy CMS commission rate, default 25%.
- Seller: starts at 15%, capped at 25%.
- Registration = no commission.
- Approval = no commission.
- Payment submitted but not verified = no commission.
- Completed/provisioned = commission becomes eligible.
- Commission base = onboarding payment actually verified/received.
- Example: ₹2,000 × 25% = ₹500.
- Example seller at 15%: ₹2,000 × 15% = ₹300.

Important: current Sidra code does NOT hardcode ₹2,000. It reads seller onboarding fee from
settings/sellerCommerce.onboardingFeePaise and falls back to settings/payments.sellerAccessFeePaise.
Keep ₹2,000 configured in Admin if that is your current fee.
