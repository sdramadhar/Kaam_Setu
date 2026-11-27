import test from 'node:test';
import assert from 'node:assert/strict';

import {
  RealtimeConversationService,
  MultilingualMessageTranslationService,
  WorkflowAutomationEngine,
  CustomerSupportTicketService,
} from '../../packages/provider-adapters/src/index.ts';

import {
  ConversationType,
  ConversationStatus,
  MessageDeliveryStatus,
  MessageType,
  WorkflowExecutionStatus,
  SupportTicketStatus,
  SupportTicketPriority,
} from '../../packages/shared-types/src/index.ts';

test('COM-001: Authenticated Conversation Creation & Member Access Control', async (t) => {
  // 1. Create assignment-linked conversation between worker and employer
  const conv = RealtimeConversationService.createConversation({
    type: ConversationType.ASSIGNMENT,
    title: 'Assignment #ASN-BLR-8924 Masonry Coordination',
    assignmentId: 'asn_blr_8924',
    organizationId: 'org_buildcon_01',
    participantUserIds: ['worker_ramesh_01', 'emp_vikram_01'],
  });

  assert.ok(conv.id.startsWith('conv_'));
  assert.equal(conv.status, ConversationStatus.ACTIVE);
  assert.equal(conv.participantUserIds.length, 2);

  // 2. Authorized member can access conversation
  const authorized = RealtimeConversationService.getConversation(conv.id, 'worker_ramesh_01');
  assert.equal(authorized.id, conv.id);

  // 3. Unauthorized user access is strictly rejected (Cross-tenant/Cross-user defense)
  assert.throws(
    () => {
      RealtimeConversationService.getConversation(conv.id, 'unauthorized_stranger_99');
    },
    /Access Denied: User unauthorized_stranger_99 is not an authorized member/
  );
});

test('COM-002: Message Dispatch, Idempotency Deduplication & Delivery Receipts', async (t) => {
  const conv = RealtimeConversationService.createConversation({
    type: ConversationType.DIRECT,
    participantUserIds: ['worker_ramesh_01', 'emp_vikram_01'],
  });

  // 1. Send text message
  const msg1 = RealtimeConversationService.sendMessage({
    conversationId: conv.id,
    senderUserId: 'emp_vikram_01',
    senderName: 'Vikram Sharma',
    textContent: 'Namaste Ramesh, please report at Entry Gate 2 with steel-toe boots.',
    idempotencyKey: 'idem_chat_msg_001',
  });

  assert.ok(msg1.id.startsWith('msg_'));
  assert.equal(msg1.deliveryStatus, MessageDeliveryStatus.SENT);
  assert.equal(msg1.textContent, 'Namaste Ramesh, please report at Entry Gate 2 with steel-toe boots.');

  // 2. Re-sending with same idempotencyKey returns existing message (No duplicate chat bubbles)
  const msg2 = RealtimeConversationService.sendMessage({
    conversationId: conv.id,
    senderUserId: 'emp_vikram_01',
    senderName: 'Vikram Sharma',
    textContent: 'Namaste Ramesh, please report at Entry Gate 2 with steel-toe boots.',
    idempotencyKey: 'idem_chat_msg_001',
  });

  assert.equal(msg2.id, msg1.id);

  // 3. Unauthorized user cannot send message in conversation
  assert.throws(
    () => {
      RealtimeConversationService.sendMessage({
        conversationId: conv.id,
        senderUserId: 'attacker_user_66',
        senderName: 'Attacker',
        textContent: 'Spam text',
        idempotencyKey: 'idem_chat_spam_01',
      });
    },
    /Access Denied/
  );

  // 4. Mark message read and verify receipt
  const readReceipt = RealtimeConversationService.markDeliveredAndRead(msg1.id, 'worker_ramesh_01');
  assert.equal(readReceipt.deliveryStatus, MessageDeliveryStatus.READ);
  assert.ok(readReceipt.readAt !== undefined);
});

test('COM-003: Voice Message & Live Location Sharing In Chat', async (t) => {
  const conv = RealtimeConversationService.createConversation({
    type: ConversationType.ASSIGNMENT,
    participantUserIds: ['worker_ramesh_01', 'emp_vikram_01'],
  });

  // 1. Send Voice Message
  const voiceMsg = RealtimeConversationService.sendMessage({
    conversationId: conv.id,
    senderUserId: 'worker_ramesh_01',
    senderName: 'Ramesh Kumar',
    type: MessageType.VOICE,
    voiceMediaUrl: 'https://storage.kaamsetu.in/voice/audio_note_981.webm',
    voiceDurationSeconds: 14,
    idempotencyKey: 'idem_voice_msg_01',
  });

  assert.equal(voiceMsg.type, MessageType.VOICE);
  assert.equal(voiceMsg.voiceDurationSeconds, 14);

  // 2. Send Consented Live Location
  const locMsg = RealtimeConversationService.sendMessage({
    conversationId: conv.id,
    senderUserId: 'worker_ramesh_01',
    senderName: 'Ramesh Kumar',
    type: MessageType.LOCATION_SHARE,
    sharedLocation: {
      latitude: 12.9716,
      longitude: 77.5946,
      addressLabel: 'Near Bengaluru Tech Park Gate 2',
      etaMinutes: 12,
      isLive: true,
    },
    idempotencyKey: 'idem_loc_share_01',
  });

  assert.equal(locMsg.type, MessageType.LOCATION_SHARE);
  assert.equal(locMsg.sharedLocation.etaMinutes, 12);
  assert.equal(locMsg.sharedLocation.isLive, true);
});

test('COM-004: Multilingual AI Message Translation (Hindi, Kannada, English)', async (t) => {
  const text = 'Shift starts at 8:30 AM tomorrow. Please bring your tools.';
  const res = MultilingualMessageTranslationService.translateMessage(text, 'en');

  assert.equal(res.originalText, text);
  assert.ok(res.translations.hi.includes('सुबह 8:30 बजे'));
  assert.ok(res.translations.kn.includes('ಬೆಳಿಗ್ಗೆ 8:30'));
  assert.equal(res.cached, false);

  // Second call uses cache
  const cachedRes = MultilingualMessageTranslationService.translateMessage(text, 'en');
  assert.equal(cachedRes.cached, true);
});

test('COM-005: Event-Driven Workflow Automation Engine (KaamSetu Flow)', async (t) => {
  // 1. Register Automated Shift Reminder Workflow
  const wf = WorkflowAutomationEngine.registerWorkflow({
    organizationId: 'org_buildcon_01',
    title: 'Automated Morning Shift Reminder',
    triggerEvent: 'SHIFT_REMINDER_T_MINUS_2H',
    conditions: [
      { field: 'isConfirmed', operator: 'EQUALS', value: true },
    ],
    actions: [
      { actionType: 'SEND_NOTIFICATION', params: { title: 'Shift Starting in 2 Hours', channel: 'IN_APP' } },
      { actionType: 'SEND_WHATSAPP', params: { template: 'shift_reminder_v1', recipientPhone: '+919845012345' } },
    ],
  });

  assert.ok(wf.id.startsWith('wf_'));
  assert.equal(wf.triggerEvent, 'SHIFT_REMINDER_T_MINUS_2H');

  // 2. Trigger Workflow with matching context
  const triggerRes = WorkflowAutomationEngine.triggerWorkflow({
    triggerEvent: 'SHIFT_REMINDER_T_MINUS_2H',
    organizationId: 'org_buildcon_01',
    eventContext: { isConfirmed: true, assignmentId: 'asn_401' },
    idempotencyKey: 'idem_flow_exec_001',
  });

  assert.equal(triggerRes.triggeredCount, 1);
  assert.equal(triggerRes.executions[0].status, WorkflowExecutionStatus.COMPLETED);
  assert.equal(triggerRes.executions[0].executedActionsCount, 2);

  // 3. Idempotent trigger prevents duplicate execution
  const duplicateTrigger = WorkflowAutomationEngine.triggerWorkflow({
    triggerEvent: 'SHIFT_REMINDER_T_MINUS_2H',
    organizationId: 'org_buildcon_01',
    eventContext: { isConfirmed: true, assignmentId: 'asn_401' },
    idempotencyKey: 'idem_flow_exec_001',
  });

  assert.equal(duplicateTrigger.executions[0].id, triggerRes.executions[0].id);
});

test('COM-006: Customer Support Ticket Management Lifecycle & SLA Resolution', async (t) => {
  // 1. Create Support Ticket
  const ticket = CustomerSupportTicketService.createTicket({
    category: 'PAYMENT_WAGES',
    subject: 'Uncredited overtime for concrete pouring shift',
    description: 'Supervisor approved 1 hour overtime, but timesheet preview shows 8 regular hours only.',
    raisedByUserId: 'worker_ramesh_01',
    priority: SupportTicketPriority.HIGH,
  });

  assert.ok(ticket.id.startsWith('tkt_'));
  assert.ok(ticket.ticketNumber.startsWith('KS-SUP-'));
  assert.equal(ticket.status, SupportTicketStatus.OPEN);
  assert.equal(ticket.priority, SupportTicketPriority.HIGH);

  // 2. Resolve Support Ticket
  const resolved = CustomerSupportTicketService.resolveTicket(
    ticket.id,
    'agent_swathi_01',
    'Verified supervisor punch log; credited additional ₹150 overtime to worker obligation.'
  );

  assert.equal(resolved.status, SupportTicketStatus.RESOLVED);
  assert.equal(resolved.assignedSupportAgentId, 'agent_swathi_01');
  assert.ok(resolved.internalNotes.length === 1);
});
