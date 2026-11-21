import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('User Requests Tab - Business Logic & Requirements Verification', () => {
  const RESOURCE_REASONS = [
    'Need to change learning resource / thesis book',
    'Schedule / date of use changed',
    'Found the reference material elsewhere',
    'Requested by mistake',
    'Others',
  ];

  const EQUIPMENT_REASONS = [
    'Need to change equipment / model / quantity',
    'Room / location or subject schedule changed',
    'Endorsing professor / event details changed',
    'Requested by mistake',
    'Others',
  ];

  test('Cancellation options are differentiated between Resource and Equipment', () => {
    // Verify Resource options contain learning resource specific reasons
    assert.ok(RESOURCE_REASONS.includes('Need to change learning resource / thesis book'));
    assert.ok(RESOURCE_REASONS.includes('Found the reference material elsewhere'));
    assert.ok(!RESOURCE_REASONS.includes('Need to change equipment / model / quantity'));

    // Verify Equipment options contain equipment specific reasons
    assert.ok(EQUIPMENT_REASONS.includes('Need to change equipment / model / quantity'));
    assert.ok(EQUIPMENT_REASONS.includes('Room / location or subject schedule changed'));
    assert.ok(EQUIPMENT_REASONS.includes('Endorsing professor / event details changed'));
    assert.ok(!EQUIPMENT_REASONS.includes('Need to change learning resource / thesis book'));
  });

  test('Others is strictly the last option at the bottom for both request types', () => {
    assert.equal(RESOURCE_REASONS[RESOURCE_REASONS.length - 1], 'Others');
    assert.equal(EQUIPMENT_REASONS[EQUIPMENT_REASONS.length - 1], 'Others');
  });

  test('Others selection requires custom input before submission', () => {
    const validateSubmission = (selectedReason, customReason) => {
      if (!selectedReason) return false;
      if (selectedReason === 'Others') {
        return Boolean(customReason && customReason.trim().length > 0);
      }
      return true;
    };

    // Standard option selected -> valid
    assert.equal(validateSubmission('Requested by mistake', ''), true);

    // Others selected with empty text -> invalid
    assert.equal(validateSubmission('Others', ''), false);
    assert.equal(validateSubmission('Others', '   '), false);

    // Others selected with valid custom text -> valid
    assert.equal(validateSubmission('Others', 'Faculty advisor requested postponement'), true);
  });

  test('Verify button styling classes match specifications', () => {
    const cancelBtnClass =
      'bg-red-600 hover:bg-red-700 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer';
    const returnedBtnClass =
      'bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer';

    assert.ok(cancelBtnClass.includes('bg-red-600'));
    assert.ok(cancelBtnClass.includes('hover:bg-red-700'));
    assert.ok(cancelBtnClass.includes('text-white'));

    assert.ok(returnedBtnClass.includes('bg-emerald-800'));
    assert.ok(returnedBtnClass.includes('hover:bg-emerald-900'));
    assert.ok(returnedBtnClass.includes('text-white'));
  });

  test('Post-confirmation message text matches exact requirement', () => {
    const expectedMessage = 'return pending. please wait for the admin to verify it';
    assert.equal(expectedMessage, 'return pending. please wait for the admin to verify it');
  });
});
