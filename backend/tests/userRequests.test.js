import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { cancelRequest, requestReturnItem } from '../controllers/requestController.js';
import { supabaseAdmin } from '../config/supabase.js';

function createMockReqRes({ body = {}, params = {}, query = {}, user = null } = {}) {
  const req = { body, params, query, user };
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

describe('User Request Actions (Cancel & Return Item)', () => {
  const testUserId = '2fa2d25d-7e59-42fb-a12a-3a5dad52eb76';

  test('cancelRequest validates required inputs', async () => {
    // Missing reqformId
    {
      const { req, res } = createMockReqRes({
        params: {},
        body: { user_id: testUserId },
      });
      await cancelRequest(req, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.responseData.success, false);
      assert.match(res.responseData.error, /Request Form ID/);
    }

    // Missing user_id
    {
      const { req, res } = createMockReqRes({
        params: { reqformId: '999999' },
        body: {},
      });
      await cancelRequest(req, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.responseData.success, false);
      assert.match(res.responseData.error, /User ID/);
    }
  });

  test('cancelRequest returns 404 for non-existent request', async () => {
    const { req, res } = createMockReqRes({
      params: { reqformId: '9999999' },
      body: { user_id: testUserId, cancellation_reason: 'Changed my mind' },
    });
    await cancelRequest(req, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.responseData.success, false);
    assert.match(res.responseData.error, /not found/i);
  });

  test('requestReturnItem validates required inputs', async () => {
    // Missing reqformId
    {
      const { req, res } = createMockReqRes({
        params: {},
        body: { user_id: testUserId },
      });
      await requestReturnItem(req, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.responseData.success, false);
      assert.match(res.responseData.error, /Request Form ID/);
    }

    // Missing user_id
    {
      const { req, res } = createMockReqRes({
        params: { reqformId: '999999' },
        body: {},
      });
      await requestReturnItem(req, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.responseData.success, false);
      assert.match(res.responseData.error, /User ID/);
    }
  });

  test('requestReturnItem returns 404 for non-existent request', async () => {
    const { req, res } = createMockReqRes({
      params: { reqformId: '9999999' },
      body: { user_id: testUserId },
    });
    await requestReturnItem(req, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.responseData.success, false);
    assert.match(res.responseData.error, /not found/i);
  });

  test('cancelRequest and requestReturnItem enforce ownership and status flow', async () => {
    // Create a temporary test request in request_form_tbl
    const now = new Date();
    const endOfUse = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours in future

    const { data: createdReq, error: insertError } = await supabaseAdmin
      .from('request_form_tbl')
      .insert({
        user_id: testUserId,
        type: 'resource',
        status: 'pending',
        purpose: 'Integration Test Purpose',
        start_of_use: now.toISOString(),
        end_of_use: endOfUse.toISOString(),
      })
      .select('reqform_id')
      .single();

    assert.ok(!insertError, `Insert failed: ${insertError?.message}`);
    const reqformId = createdReq.reqform_id;

    try {
      // 1. Rejects cancellation if user_id is wrong (ownership check)
      {
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: {
            user_id: '00000000-0000-0000-0000-000000000000',
            cancellation_reason: 'Testing wrong user',
          },
        });
        await cancelRequest(req, res);
        assert.equal(res.statusCode, 403);
        assert.equal(res.responseData.success, false);
      }

      // 2. Cannot return a request with status 'pending'
      {
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: { user_id: testUserId },
        });
        await requestReturnItem(req, res);
        assert.equal(res.statusCode, 400);
        assert.equal(res.responseData.success, false);
        assert.match(res.responseData.error, /borrowed/i);
      }

      // 3. Successfully cancel pending request
      {
        const reason = 'Schedule / date of use changed';
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: {
            user_id: testUserId,
            cancellation_reason: reason,
          },
        });
        await cancelRequest(req, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.responseData.success, true);
        assert.equal(res.responseData.data.status, 'cancelled');
        assert.equal(res.responseData.data.cancellation_reason, reason);
        assert.ok(res.responseData.data.cancelled_at);
        assert.ok(res.responseData.data.updated_at);
      }

      // 4. Cannot cancel an already cancelled request
      {
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: { user_id: testUserId, cancellation_reason: 'Already cancelled' },
        });
        await cancelRequest(req, res);
        assert.equal(res.statusCode, 400);
        assert.equal(res.responseData.success, false);
        assert.match(res.responseData.error, /pending/i);
      }

      // 5. Update row to 'borrowed' to test return-item flow
      await supabaseAdmin
        .from('request_form_tbl')
        .update({ status: 'borrowed', updated_at: new Date().toISOString() })
        .eq('reqform_id', reqformId);

      // Rejects return if user_id does not match
      {
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: { user_id: '00000000-0000-0000-0000-000000000000' },
        });
        await requestReturnItem(req, res);
        assert.equal(res.statusCode, 403);
        assert.equal(res.responseData.success, false);
      }

      // Successfully request return of borrowed item
      {
        const { req, res } = createMockReqRes({
          params: { reqformId: String(reqformId) },
          body: { user_id: testUserId },
        });
        await requestReturnItem(req, res);
        assert.equal(res.statusCode, 200);
        assert.equal(res.responseData.success, true);
        assert.equal(
          res.responseData.message,
          'return pending. please wait for the admin to verify it'
        );
        assert.equal(res.responseData.data.status, 'return_pending');
        assert.ok(res.responseData.data.return_requested_at);
        assert.ok(res.responseData.data.updated_at);
      }
    } finally {
      // Clean up the created test row
      await supabaseAdmin
        .from('request_form_tbl')
        .delete()
        .eq('reqform_id', reqformId);
    }
  });
});
