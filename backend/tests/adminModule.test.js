import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { toDbStatus, toUiStatus } from '../utils/statusMap.js';
import { isAllowedRequestTransition } from '../utils/requestTransitions.js';
import { canArchiveStatus } from '../utils/archivePolicy.js';
import { validateProgress } from '../middleware/validateInput.js';
import { updateAdminRequestProgress } from '../controllers/adminRequestActionsController.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Admin Module Status, Rejection & Validation', () => {
  test('statusMap supports rejected <-> Rejected mapping', () => {
    assert.equal(toDbStatus('Rejected'), 'rejected');
    assert.equal(toUiStatus('rejected'), 'Rejected');
  });

  test('requestTransitions and archivePolicy allow Rejected lifecycle', () => {
    assert.equal(isAllowedRequestTransition('pending', 'rejected'), true);
    assert.equal(isAllowedRequestTransition('ready_to_claim', 'rejected'), true);
    assert.equal(canArchiveStatus('rejected'), true);
    assert.equal(canArchiveStatus('returned'), true);
    assert.equal(canArchiveStatus('cancelled'), true);
    assert.equal(canArchiveStatus('pending'), false);
  });

  test('validateProgress accepts rejection_reason payload field', () => {
    let passed = false;
    const req = {
      body: {
        progress: 'Rejected',
        expectedStatus: 'Pending',
        remarks: '',
        returnConfirmed: false,
        rejection_reason: 'Item unavailable / out of stock for the requested schedule',
      },
    };
    const res = createMockRes();
    validateProgress(req, res, () => {
      passed = true;
    });
    assert.equal(passed, true);
    assert.equal(res.body, null);
  });

  test('updateAdminRequestProgress rejects empty rejection_reason when status is Rejected', async () => {
    const req = {
      params: { id: '999999' },
      body: {
        progress: 'Rejected',
        expectedStatus: 'Pending',
        remarks: '',
        rejection_reason: '   ',
      },
      admin: { id: '71e8d5a1-0a0b-4b59-aff7-fc8ff4f41e96' },
    };
    const res = createMockRes();
    await updateAdminRequestProgress(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body?.success, false);
    assert.match(res.body?.error || '', /rejection reason/i);
  });

  test('updateAdminRequestProgress blocks further progression from Rejected status', async () => {
    const req = {
      params: { id: '999999' },
      body: {
        progress: 'Borrowed',
        expectedStatus: 'Rejected',
      },
      admin: { id: '71e8d5a1-0a0b-4b59-aff7-fc8ff4f41e96' },
    };
    const res = createMockRes();
    await updateAdminRequestProgress(req, res);
    assert.equal(res.statusCode, 409);
    assert.equal(res.body?.success, false);
  });
});
