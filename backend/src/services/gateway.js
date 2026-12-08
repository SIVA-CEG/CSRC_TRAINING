// Payment gateway abstraction.
// PAYMENT_MODE=mock  -> uses the built-in fake SBI/UPI page for development.
// PAYMENT_MODE=sbi   -> to be filled in once you have SBIePay merchant credentials.

exports.initiate = async (reg, client) => {
  if ((process.env.PAYMENT_MODE || 'mock') === 'mock') {
    return { type: 'mock', url: `${process.env.CLIENT_URL}/pay/mock/${reg.id}` };
  }

  // TODO (SBIePay): build the encrypted request exactly as per the integration
  // kit SBI gives you (merchant id, order/txn id = reg.reg_no, amount = reg.amount,
  // success/fail callback = POST /api/payments/sbi/callback), then return:
  // return { type: 'redirect', url: '<sbi payment url>', fields: { ...formFields } };
  throw new Error('SBIePay is not configured yet');
};