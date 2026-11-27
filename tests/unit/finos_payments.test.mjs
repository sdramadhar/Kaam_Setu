import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DoubleEntryLedgerEngine,
  PaymentOrchestrationService,
  WorkerBeneficiaryService,
  WorkerPayoutService,
  FinancialReconciliationAndEwaService,
} from '../../packages/provider-adapters/src/index.ts';

import {
  PaymentOrderStatus,
  WorkerPayoutStatus,
  BeneficiaryAccountType,
  BeneficiaryStatus,
  LedgerEntryDirection,
  FinancialReconciliationStatus,
} from '../../packages/shared-types/src/index.ts';

test('FIN-001: Double-Entry Financial Ledger Balanced Journals & Invariants', async (t) => {
  // Initialize standard accounts
  DoubleEntryLedgerEngine.initializeStandardAccounts();

  // 1. Post balanced journal: ₹1,000 (100,000 paise) payment captured
  const journal = DoubleEntryLedgerEngine.postJournal({
    journalReference: 'JNL-TEST-001',
    sourceEvent: 'EMPLOYER_PAYMENT_CAPTURED',
    sourceReferenceId: 'ord_test_001',
    entries: [
      { accountCode: '1010-PROVIDER-CLEARING', direction: LedgerEntryDirection.DEBIT, amountPaise: 100000 },
      { accountCode: '2010-WAGE-PAYABLES', direction: LedgerEntryDirection.CREDIT, amountPaise: 100000 },
    ],
  });

  assert.ok(journal.id.startsWith('jnl_'));
  assert.equal(journal.isBalanced, true);
  assert.equal(journal.totalDebitPaise, 100000);
  assert.equal(journal.totalCreditPaise, 100000);

  // 2. Reject unbalanced journal (Debit != Credit)
  assert.throws(
    () => {
      DoubleEntryLedgerEngine.postJournal({
        journalReference: 'JNL-UNBALANCED-001',
        sourceEvent: 'TEST_EVENT',
        sourceReferenceId: 'ref_001',
        entries: [
          { accountCode: '1010-PROVIDER-CLEARING', direction: LedgerEntryDirection.DEBIT, amountPaise: 50000 },
          { accountCode: '2010-WAGE-PAYABLES', direction: LedgerEntryDirection.CREDIT, amountPaise: 40000 },
        ],
      });
    },
    /Unbalanced ledger journal!/
  );

  // 3. Immutability & Replay Defense: Reject duplicate posting of same reference
  assert.throws(
    () => {
      DoubleEntryLedgerEngine.postJournal({
        journalReference: 'JNL-TEST-001',
        sourceEvent: 'DUPLICATE_ATTEMPT',
        sourceReferenceId: 'ord_test_001',
        entries: [
          { accountCode: '1010-PROVIDER-CLEARING', direction: LedgerEntryDirection.DEBIT, amountPaise: 100000 },
          { accountCode: '2010-WAGE-PAYABLES', direction: LedgerEntryDirection.CREDIT, amountPaise: 100000 },
        ],
      });
    },
    /Duplicate journal posting prevented/
  );

  // 4. Verify Trial Balance
  const tb = DoubleEntryLedgerEngine.getTrialBalance();
  assert.ok(Array.isArray(tb));
  const clearing = tb.find((a) => a.accountCode === '1010-PROVIDER-CLEARING');
  const payables = tb.find((a) => a.accountCode === '2010-WAGE-PAYABLES');
  assert.equal(clearing.balancePaise, 100000);
  assert.equal(payables.balancePaise, 100000);
});

test('FIN-002: Payment Order Creation & Idempotency Key Deduplication', async (t) => {
  // 1. Create payment order for approved wage obligation: ₹950 (95,000 paise)
  const order1 = PaymentOrchestrationService.createPaymentOrder({
    employerId: 'emp_vikram_01',
    organizationId: 'org_buildcon_01',
    wageObligationId: 'wobl_901',
    timesheetId: 'ts_finalized_777',
    amountPaise: 95000,
    provider: 'SANDBOX',
    idempotencyKey: 'idem_ord_p8_001',
  });

  assert.ok(order1.id.startsWith('ord_'));
  assert.equal(order1.amountPaise, 95000);
  assert.equal(order1.status, PaymentOrderStatus.CREATED);
  assert.ok(order1.upiPaymentLink.includes('950.00'));

  // 2. Idempotent retry returns existing order without creating new record
  const order2 = PaymentOrchestrationService.createPaymentOrder({
    employerId: 'emp_vikram_01',
    organizationId: 'org_buildcon_01',
    wageObligationId: 'wobl_901',
    timesheetId: 'ts_finalized_777',
    amountPaise: 95000,
    provider: 'SANDBOX',
    idempotencyKey: 'idem_ord_p8_001',
  });

  assert.equal(order2.id, order1.id);
  assert.equal(order2.orderReference, order1.orderReference);

  // 3. Reject invalid non-positive amounts
  assert.throws(
    () => {
      PaymentOrchestrationService.createPaymentOrder({
        employerId: 'emp_vikram_01',
        amountPaise: -5000,
        idempotencyKey: 'idem_invalid_001',
      });
    },
    /Invalid payment order amount/
  );
});

test('FIN-003: Payment Webhook Processing, Amount Tamper Defense & Deduplication', async (t) => {
  const order = PaymentOrchestrationService.createPaymentOrder({
    employerId: 'emp_vikram_01',
    amountPaise: 80000, // ₹800.00
    idempotencyKey: 'idem_webhook_test_01',
  });

  // 1. Amount tampering rejection: Webhook reporting different amount is rejected
  assert.throws(
    () => {
      PaymentOrchestrationService.verifyAndProcessWebhook({
        provider: 'SANDBOX',
        eventId: 'evt_tampered_01',
        eventType: 'payment.captured',
        orderId: order.id,
        paidAmountPaise: 50000, // Tampered: 50,000 instead of 80,000
      });
    },
    /Payment amount tampering detected!/
  );

  // 2. Successful webhook processing
  const res1 = PaymentOrchestrationService.verifyAndProcessWebhook({
    provider: 'SANDBOX',
    eventId: 'evt_valid_01',
    eventType: 'payment.captured',
    orderId: order.id,
    paidAmountPaise: 80000,
  });

  assert.equal(res1.success, true);
  assert.equal(res1.duplicate, false);
  assert.equal(res1.order.status, PaymentOrderStatus.CAPTURED);

  // 3. Webhook replay / duplicate delivery protection
  const res2 = PaymentOrchestrationService.verifyAndProcessWebhook({
    provider: 'SANDBOX',
    eventId: 'evt_valid_01', // Same eventId
    eventType: 'payment.captured',
    orderId: order.id,
    paidAmountPaise: 80000,
  });

  assert.equal(res2.success, true);
  assert.equal(res2.duplicate, true); // Safe deduplication
});

test('FIN-004: Worker Beneficiary Tokenization & Account Masking', async (t) => {
  // 1. Register Bank Account
  const bankBen = WorkerBeneficiaryService.registerBeneficiary({
    workerId: 'worker_mukesh_01',
    accountType: BeneficiaryAccountType.BANK_ACCOUNT,
    accountNumber: '10009876543214219',
    ifscOrRouting: 'HDFC0001234',
    beneficiaryName: 'Mukesh Kumar',
  });

  assert.ok(bankBen.id.startsWith('ben_'));
  assert.equal(bankBen.maskedAccountNumber, '•••• •••• 4219');
  assert.equal(bankBen.status, BeneficiaryStatus.VERIFIED);
  assert.ok(bankBen.coolingPeriodEndsAt !== undefined);

  // 2. Register UPI VPA
  const upiBen = WorkerBeneficiaryService.registerBeneficiary({
    workerId: 'worker_mukesh_01',
    accountType: BeneficiaryAccountType.VPA_UPI,
    accountNumber: 'mukesh.shramik@okhdfcbank',
    beneficiaryName: 'Mukesh Kumar',
  });

  assert.equal(upiBen.maskedAccountNumber, 'mu••••@okhdfcbank');

  // 3. Query beneficiaries for worker
  const list = WorkerBeneficiaryService.listWorkerBeneficiaries('worker_mukesh_01');
  assert.equal(list.length, 2);
});

test('FIN-005: Worker Payout Concurrency Locks & Duplicate Prevention', async (t) => {
  // 1. Successful Payout Request
  const payout = WorkerPayoutService.requestPayout({
    workerId: 'worker_mukesh_01',
    timesheetId: 'ts_metro_401',
    wageObligationId: 'wobl_metro_401',
    beneficiaryId: 'ben_test_01',
    amountPaise: 95000,
    idempotencyKey: 'idem_payout_001',
    timesheetStatus: 'FINALIZED',
  });

  assert.ok(payout.id.startsWith('payout_'));
  assert.equal(payout.status, WorkerPayoutStatus.SUBMITTED);
  assert.equal(payout.amountPaise, 95000);

  // 2. Duplicate Payout Request on Same Timesheet Rejected
  assert.throws(
    () => {
      WorkerPayoutService.requestPayout({
        workerId: 'worker_mukesh_01',
        timesheetId: 'ts_metro_401', // Same timesheet
        wageObligationId: 'wobl_metro_401',
        beneficiaryId: 'ben_test_01',
        amountPaise: 95000,
        idempotencyKey: 'idem_payout_002', // Different idempotency key
        timesheetStatus: 'FINALIZED',
      });
    },
    /Active or completed payout already exists for timesheet/
  );

  // 3. Reject Payout for Non-Finalized Timesheet
  assert.throws(
    () => {
      WorkerPayoutService.requestPayout({
        workerId: 'worker_mukesh_01',
        timesheetId: 'ts_draft_999',
        wageObligationId: 'wobl_draft_999',
        beneficiaryId: 'ben_test_01',
        amountPaise: 50000,
        idempotencyKey: 'idem_payout_003',
        timesheetStatus: 'SUBMITTED', // Not FINALIZED
      });
    },
    /Timesheet must be in FINALIZED or APPROVED status/
  );

  // 4. Confirm Payout Success & Digital Wage Receipt Generation
  const result = WorkerPayoutService.confirmPayoutSuccess(payout.id);
  assert.equal(result.payout.status, WorkerPayoutStatus.SUCCEEDED);
  assert.ok(result.receipt.id.startsWith('rcp_'));
  assert.equal(result.receipt.netPaidPaise, 95000);
  assert.ok(result.receipt.sha256VerificationHash.length === 64);
});

test('FIN-006: Earned Wage Access (EWA) Eligibility & Non-Credit Invariants', async (t) => {
  // 1. Eligible when employer has funded obligation in protection
  const ewaEligible = FinancialReconciliationAndEwaService.computeEwaEligibility({
    workerId: 'worker_mukesh_01',
    finalizedUnpaidWagesPaise: 100000, // ₹1,000.00
    employerFundedInProtection: true,
  });

  assert.equal(ewaEligible.isEligibleForImmediatePayout, true);
  assert.equal(ewaEligible.maxEligibleDrawPaise, 80000); // 80% draw: ₹800.00
  assert.equal(ewaEligible.transparentProcessingFeePaise, 0); // Non-predatory, 0 fees

  // 2. Ineligible when employer has not funded obligation
  const ewaIneligible = FinancialReconciliationAndEwaService.computeEwaEligibility({
    workerId: 'worker_suresh_02',
    finalizedUnpaidWagesPaise: 100000,
    employerFundedInProtection: false,
  });

  assert.equal(ewaIneligible.isEligibleForImmediatePayout, false);
  assert.equal(ewaIneligible.maxEligibleDrawPaise, 0);
  assert.match(ewaIneligible.ineligibilityReason, /not yet confirmed in payment protection/);
});

test('FIN-007: Financial Reconciliation Engine & Discrepancy Case Management', async (t) => {
  const orders = [
    {
      id: 'ord_rec_01',
      orderReference: 'KS-ORD-01',
      employerId: 'emp_01',
      amountPaise: 95000,
      currency: 'INR',
      provider: 'SANDBOX',
      status: PaymentOrderStatus.CAPTURED,
      idempotencyKey: 'idem_rec_01',
      expiresAt: '',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'ord_rec_02',
      orderReference: 'KS-ORD-02',
      employerId: 'emp_02',
      amountPaise: 50000,
      currency: 'INR',
      provider: 'SANDBOX',
      status: PaymentOrderStatus.FAILED, // Discrepancy trigger
      idempotencyKey: 'idem_rec_02',
      expiresAt: '',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const recon = FinancialReconciliationAndEwaService.runReconciliation(orders, []);
  assert.equal(recon.matchedCount, 1);
  assert.equal(recon.discrepancyCount, 1);
  assert.equal(recon.cases[0].orderId, 'ord_rec_02');
  assert.equal(recon.cases[0].status, FinancialReconciliationStatus.DISCREPANCY_DETECTED);
  assert.equal(recon.cases[0].discrepancyPaise, 50000);
});
