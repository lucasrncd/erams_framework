import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  sendSchoolEmailOtp,
  verifySchoolEmailOtp,
  schoolEmailOtpStore,
} from '../controllers/authController.js';

// Mock helper for Express req/res
function createMockReqRes({ body = {}, params = {}, query = {} } = {}) {
  const req = { body, params, query };
  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    json(data) {
      responseData = data;
      return res;
    },
    get statusCode() {
      return statusCode;
    },
    get responseData() {
      return responseData;
    },
  };

  return { req, res };
}

describe('School Email OTP Flow', () => {
  beforeEach(() => {
    schoolEmailOtpStore.clear();
  });

  test('sendSchoolEmailOtp rejects invalid email domain', async () => {
    const { req, res } = createMockReqRes({
      body: {
        userId: 'test-user-1',
        schoolEmail: 'student@gmail.com',
      },
    });

    await sendSchoolEmailOtp(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.responseData.success, false);
    assert.match(res.responseData.error, /@tup\.edu\.ph/);
  });

  test('sendSchoolEmailOtp enforces 1-minute (60 seconds) resend cooldown', async () => {
    const testEmail = 'cooldown.student@tup.edu.ph';
    const now = Date.now();

    // Pre-populate an active OTP within cooldown
    schoolEmailOtpStore.set(testEmail, {
      code: '123456',
      userId: 'test-user-1',
      schoolEmail: testEmail,
      expiresAt: now + 3 * 60 * 1000,
      resendAvailableAt: now + 45 * 1000, // 45 seconds left
    });

    const { req, res } = createMockReqRes({
      body: {
        userId: 'test-user-1',
        schoolEmail: testEmail,
      },
    });

    await sendSchoolEmailOtp(req, res);
    assert.equal(res.statusCode, 429);
    assert.equal(res.responseData.success, false);
    assert.match(res.responseData.error, /Please wait \d+ seconds/);
    assert.ok(res.responseData.retryAfter > 0);
  });

  test('verifySchoolEmailOtp rejects expired OTP after 3 minutes', async () => {
    const testEmail = 'expired.student@tup.edu.ph';
    const now = Date.now();

    // Store an expired OTP (expired 5 seconds ago)
    schoolEmailOtpStore.set(testEmail, {
      code: '654321',
      userId: 'test-user-1',
      schoolEmail: testEmail,
      expiresAt: now - 5000,
      resendAvailableAt: now - 120000,
    });

    const { req, res } = createMockReqRes({
      body: {
        userId: 'test-user-1',
        schoolEmail: testEmail,
        token: '654321',
      },
    });

    await verifySchoolEmailOtp(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.responseData.success, false);
    assert.equal(
      res.responseData.error,
      'Verification code has expired after 3 minutes. Please request a new code.'
    );
    // Verified that expired entry is cleaned up
    assert.equal(schoolEmailOtpStore.has(testEmail), false);
  });

  test('verifySchoolEmailOtp strictly preserves leading zeros in 6-digit codes', async () => {
    const testEmail = 'leadingzero.student@tup.edu.ph';
    const now = Date.now();

    // Store code with leading zero e.g. '042819'
    schoolEmailOtpStore.set(testEmail, {
      code: '042819',
      userId: 'test-user-leading-zero',
      schoolEmail: testEmail,
      expiresAt: now + 3 * 60 * 1000,
      resendAvailableAt: now + 60 * 1000,
    });

    // Mismatched code e.g. '42819' without leading zero
    const { req: mismatchReq, res: mismatchRes } = createMockReqRes({
      body: {
        userId: 'test-user-leading-zero',
        schoolEmail: testEmail,
        token: '42819', // Only 5 digits
      },
    });

    await verifySchoolEmailOtp(mismatchReq, mismatchRes);
    assert.equal(mismatchRes.statusCode, 400);
    assert.equal(mismatchRes.responseData.success, false);
    assert.equal(
      mismatchRes.responseData.error,
      'Please enter all 6 digits of your verification code.'
    );

    // Entry should still remain in store for re-try
    assert.equal(schoolEmailOtpStore.has(testEmail), true);
  });

  test('verifySchoolEmailOtp rejects mismatched 6-digit code', async () => {
    const testEmail = 'mismatch.student@tup.edu.ph';
    const now = Date.now();

    schoolEmailOtpStore.set(testEmail, {
      code: '112233',
      userId: 'test-user-1',
      schoolEmail: testEmail,
      expiresAt: now + 3 * 60 * 1000,
      resendAvailableAt: now + 60 * 1000,
    });

    const { req, res } = createMockReqRes({
      body: {
        userId: 'test-user-1',
        schoolEmail: testEmail,
        token: '998877',
      },
    });

    await verifySchoolEmailOtp(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.responseData.success, false);
    assert.equal(
      res.responseData.error,
      'Invalid verification code. Please check the code sent to your email and try again.'
    );

    // Entry should still remain in store for correct re-try within 3 minutes
    assert.equal(schoolEmailOtpStore.has(testEmail), true);
  });

  test('verifySchoolEmailOtp normalizes email and token correctly', async () => {
    const testEmail = 'case.student@tup.edu.ph';
    const testUuid = 'a0000000-0000-0000-0000-000000000001';
    const now = Date.now();

    schoolEmailOtpStore.set(testEmail, {
      code: '058123',
      userId: testUuid,
      schoolEmail: testEmail,
      expiresAt: now + 3 * 60 * 1000,
      resendAvailableAt: now + 60 * 1000,
    });

    // Submitting with mixed case, whitespace, formatted token
    const { req, res } = createMockReqRes({
      body: {
        userId: testUuid,
        schoolEmail: '  Case.Student@TUP.EDU.PH  ',
        token: ' 0 5 8 1 2 3 ',
      },
    });

    // This will attempt the Supabase DB update. We verify that token and email
    // matched the entry and the entry was consumed/deleted from the store.
    await verifySchoolEmailOtp(req, res);
    assert.equal(schoolEmailOtpStore.has(testEmail), false);
  });

  test('verifySchoolEmailOtp end-to-end database update with real profile', async () => {
    const { supabaseAdmin } = await import('../config/supabase.js');
    const testUserId = '71e8d5a1-0a0b-4b59-aff7-fc8ff4f41e96';
    const testSchoolEmail = 'audit.verify@tup.edu.ph';
    const code = '849201';
    const now = Date.now();

    schoolEmailOtpStore.set(testSchoolEmail, {
      code,
      userId: testUserId,
      schoolEmail: testSchoolEmail,
      expiresAt: now + 3 * 60 * 1000,
      resendAvailableAt: now + 60 * 1000,
    });

    const { req, res } = createMockReqRes({
      body: {
        userId: testUserId,
        schoolEmail: testSchoolEmail,
        token: code,
      },
    });

    await verifySchoolEmailOtp(req, res);

    try {
      assert.equal(res.statusCode, 200);
      assert.equal(res.responseData.success, true);
      assert.equal(res.responseData.schoolEmail, testSchoolEmail);
      assert.equal(res.responseData.user.school_email, testSchoolEmail);

      // Verify OTP entry was consumed from store
      assert.equal(schoolEmailOtpStore.has(testSchoolEmail), false);

      // Verify row in database
      const { data: dbProfile } = await supabaseAdmin
        .from('profiles')
        .select('id, school_email')
        .eq('id', testUserId)
        .single();

      assert.equal(dbProfile.school_email, testSchoolEmail);
    } finally {
      // Revert test profile back to clean state
      await supabaseAdmin
        .from('profiles')
        .update({ school_email: null, updated_at: new Date().toISOString() })
        .eq('id', testUserId);
    }
  });
});
