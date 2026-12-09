# TeamUp modules and MySQL design

Baseline: TeamUp SRS v0.13, 23 November 2026, pp. 1–4. Both Claude drafts returned Page not found. Target stack: React/TypeScript, Laravel and MySQL. The SRS archive stack describes the earlier implementation.

## Modules and traceability

| Area | Scope | SRS |
|---|---|---|
| Landing | Public turf and ground listings and details, public match and published tournament listings and details, counters, approved reviews, About and How It Works, FAQs, Contact, guest Support, registration/login and Turf Owner registration. Include the earlier 60-second star prompt. | LP-01–02 |
| User discovery and booking | Feed, match drawer, turf details/photos/rates/availability/past tournaments, sharing, Google Maps and tournament inquiries. Ask Yes/No about match creation before Razorpay or eligible coin payment. Only the holder of the confirmed booking may post a match. Ask for confirmation to convert Yes-without-a-post to turf-only and email the holder upon conversion. | UP-01–02, UP-10, BK-01 |
| Match participation | Join requests, guest details, host review/approval, individual guest cancellations, confirmed roster and removal, confirmed-only WhatsApp access. Keep Interested independent of joining. | UP-03–04 |
| User account and friends | Profile/password, bookings/payment/refund/wallet history and support. Search profiles with visibility controls, accept/decline friend requests, reciprocal friends and event invitations. Invitations follow normal admission. Email requests, responses and relevant schedule, venue, registration and cancellation updates. | UP-05–09 |
| Turf Owner | Landing or staff-assisted registration and admin approval of accounts and individual turfs. Manage grounds/photos/prices, availability, online and offline bookings, occupancy, payments/revenue, offers/redemptions/reviews, profile/payout details, subscriptions and platform fees. Restrict creation and tournament management by entitlement. Support inquiries to Admin. | TO-01–02, TO-04–05 |
| Tournaments | Owner/organizer manages current/past tournaments, photos, details, publication, inquiries, registration review, rule publication, payment, cancellation and payout. | TO-03, TR-01 |
| Admin | Active login and scoped metrics. Page visibility and separate CRUD/import/export permissions, with record scope across all SRS resources. Teams, roles, reviews, Landing review selection, commission overrides, panel settings, policy approvals and support replies. | AD-01–06 |
| Super Admin role | Full access, admin accounts, teams, team heads and Admin layout within the Admin Panel. Route Admin and Turf Owner through a common back-office sign-in. | SA-01 |
| Shared services | Payment confirmation and receipts, holds, ledger, commissions, refunds, withdrawals, email and reconciliation. | PAY-01–03, MAIL-01–02, REF-01–06 |

## MySQL table design

IDs are primary keys unless stated. Fields ending in _id are foreign keys except external/audit references. Use InnoDB, utf8mb4, UTC timestamps, ground-local display timezone, integer paise and coin units, and basis points for rates. All mutable records carry timestamps.

| Domain | Tables and key data |
|---|---|
| Identity and access | users(username/email unique, profile fields, visibility, password, status); turf(id, owner_user_id unique, turf_name, turf_email, turf_phone, turf_address, approval_status, submitted_by_user_id, reviewed_by_user_id, reviewed_at, rejection_reason); payout_accounts(user_id, provider beneficiary token, masked details, status); roles; permissions; user_roles; role_permissions; admin_teams(head_user_id); admin_team_members; admin_record_scopes(team_id, permission_id, resource and scope); audit_logs(actor, action, record, changes, time). |
| Turf inventory | sports; grounds(turf_id, address, coordinates, timezone, contact, publication approval); ground_sports; ground_photos; ground_opening_hours; ground_price_rules; ground_slots(ground_id, starts_at, ends_at, price); bookings(holder, recorder, channel, mode, match intent, price, commission, policy version, status); booking_slots(history); slot_allocations(slot_id PK, booking_id, expiry, state). |
| Policy | turf_policy_versions(ground_id, version, minimum attendance, refund rate, turf-only terms and method, approval); platform_policy_versions(cutoff minutes, early/late rates, effective date); commission_rules(ground/user/global scope, rate, effective dates). Bind approved versions and commission snapshots to affected records. |
| Matches | matches(booking_id unique, host, sport, visibility, schedule, capacity, host_plays, fee, cutoff policy version, WhatsApp URL, status, result); match_interests(match_id, user_id); match_join_requests(match_id, applicant, decision, decided_by); match_spots(request_id, match_id, user or guest details, allocated fee, status). Each guest has a separate spot and refund allocation. |
| Tournaments | tournaments(turf_id, sport, schedule, registration window, capacity, publication, status); tournament_bookings; tournament_photos; tournament_organizers; tournament_rule_versions(entry fee, approval requirement, terms, version); tournament_registrations(entrant, rules, details, decision, status); tournament_inquiries; tournament_inquiry_replies. |
| Social | friendships(canonical unique user pair, requester, status); event_invitations(sender, recipient, exactly one match/tournament target, response). |
| Commercial and public content | offers(turf_id, ground_id, code, validity, parameters); offer_redemptions(offer, user, booking, discount, status); reviews(author, ground or website, stars, moderation, Landing selection); subscription_plans(entitlements and price); owner_subscriptions(turf_id, plan, payment, validity); owner_fee_charges(turf_id, purpose, amount, status). |
| Payment and finance | payable_orders(unique reference, payer, purpose, amount, status); payments(order, method, unique provider reference, status); payment_events(unique provider/event pair); payment_allocations(payment, exactly one booking, spot, registration, subscription or owner fee); wallet_accounts(owner and balance type); wallet_transactions(unique idempotency key, original payment, kind); wallet_entries(transaction, account, signed amount); earning_holds(allocation, beneficiary, amount, release_at, status); commissions(allocation, rule, amount, reversal); settlement_runs(unique operation key); refund_cases(allocation, policy, evidence, reviewer, status); refunds(case, allocation, recipient, method, amount, status, unique operation key); bank_withdrawals(user, payout account, amount, status, unique reference, reserve/completion transactions). |
| Support and settings | support_tickets(requester/contact, assigned team, subject, status); support_replies(ticket, author, body); panel_settings(panel and key unique, value, actor); notification_outbox(event, recipient, template, unique dedupe key, state, attempts); bulk_jobs(actor, resource, operation, state and results). |

## Landing Panel tables

The schema has 64 tables after adding these two public content tables.

| Table | Columns and purpose |
|---|---|
| `landing_pages` | `id`, `slug` (unique), `title`, `body`, `status`, `published_at`, `updated_by_user_id`, `created_at`, `updated_at`. Stores editable Home and About content. |
| `landing_faqs` | `id`, `question`, `answer`, `sort_order`, `status`, `published_at`, `updated_by_user_id`, `created_at`, `updated_at`. Stores ordered FAQ entries. |

Guests browse approved turf and ground listings, public matches, published tournaments and approved reviews using the existing operational tables. Public booking and tournament counters use aggregate counts. Guests submit inquiries through `support_tickets` with a nullable `requester_user_id` and their contact name and email. Admins reply through `support_replies` and publish Landing content in the existing Admin Panel. Guests sign in to book, join or register for a tournament.

One `turf` row describes a Turf Owner's registered business. Its unique `owner_user_id` refers to `users.id`. Each bookable ground has its own row in `grounds`, with `grounds.turf_id` pointing to `turf.id`.

## Business rules

1. Online and offline bookings lock the same canonical, non-overlapping ground slots. Confirm online only after verified payment plus slot reservation. If a successful payment arrives for an unavailable slot or spot, credit one full coin refund including commission and reverse any commission allocation. Once confirmed, email the buyer with booking ID, turf, times, amount and payment reference. Notify the owner and send players a paid-entry update.
2. Turf commission resolves turf override → user override → global default. Hold owner net earnings until scheduled match end or turf-only slot end. Hold host match entry earnings until scheduled match end. Apply refunds before releasing balances. A failed payout restores the same available balance once.
3. Count each confirmed guest and a playing host against capacity. A paid spot requires verified payment and host acceptance. Lock the match when confirming seats. Removing a paid participant refunds 100% in coins. Voluntary withdrawal before cutoff refunds 80% in coins and credits TeamUp 20%. At/after cutoff and before start the split is 60%/40%. Both debit the whole fee from the host hold. Self-cancellation ends at match start.
4. Host cancellation returns eligible entry payments through their original methods and skips previously cancelled players. Owner cancellation returns the full turf payment and linked match entry payments by original methods. The owner funds their share and TeamUp reverses commission. On ₹1,000 with ₹100 commission, the shares are ₹900 and ₹100.
5. Use the approved turf policy tied to the booking. At match end count confirmed eligible spots divided by total capacity. Count paid spots only after payment succeeds. Strictly below minimum qualifies. Refund the configured percentage of owner net held funds to the host in coins. On ₹1,000 with ₹100 commission, a 50% refund credits ₹450 to the host and leaves ₹450 for the owner. Apply standard refunds automatically and send disputed/manual adjustments to Admin. Apply approved terms and specified refund method for turf-only user cancellation.
6. Publish tournament fees, approval requirements and cancellation terms before registration opens. Hold organizer earnings until tournament end. Tournament cancellation, including after owner cancellation of a linked booking, fully refunds paid entrants.
7. Use balanced ledger postings with separate spendable coins, held earnings, withdrawable earnings and TeamUp balances. Record original allocations and recipients. Make payment callbacks, settlement, payout and email delivery retry-safe. Scope API records, exports and profile views by permission/ownership. Limit participant review to relevant details and protect payout data.

## Acceptance checks and open integration choices

Verify concurrent booking, offline blocking, receipt deduplication, full delayed-payment refund, friend and invite emails, authorized approvals, individual guest cancellation, and payout timing/failure recovery. Test ₹100 withdrawal on both sides of the cutoff and exactly at it. At 50% of 10 spots, four qualifies and five meets the minimum. Verify audit actor/time, profile visibility, exports, responsive screens and pending/completed/failed finance states.

Payout provider remains an SRS open decision. Checkout timeout, coin conversion and rounding, tournament refund method and mixed-source payment allocation need confirmation before payment integration. This deliverable is a schema specification for Laravel migrations.

