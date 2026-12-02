import { paths } from '../../../app/utils/paths';
import { CheckoutPageObject } from '../../support/pageObjects/CheckoutPageObject';
import { MyAccountPageObject } from '../../support/pageObjects/MyAccountPageObject';
import { PaymentStatusScreen } from '../../support/pageObjects/PaymentStatusScreen';
import { TEST_SYSTEM_DOMAIN } from '../../support/variables.ts';

const checkout = new CheckoutPageObject();
const myAccount = new MyAccountPageObject();
const paymentStatus = new PaymentStatusScreen();

// The Mollie sandbox is slow to respond, so the default 5s request timeout is too short
const MOLLIE_REQUEST_TIMEOUT = 30_000;

beforeEach(() => {
  cy.clearCookies();
  cy.addToCart();
  cy.visitAndHydrate(paths.authLogin);

  cy.intercept('/plentysystems/doLogin').as('doLogin');
  myAccount.successLogin();
  cy.wait('@doLogin');
  checkout.goToCheckoutPath(true).acceptTerms();
});

describe('Mollie payment methods', () => {
  // The credit card test fails if "MOLLIE_TEST_MODE=true" is missing in the .env. Make sure it's set locally and in the GitHub Action runtime.
  it('[feature] Check mollie credit card payment and place a test order', () => {
    cy.intercept('/plentysystems/doAdditionalInformation').as('doAdditionalInformation');
    cy.intercept('/plentysystems/doPreparePayment').as('doPreparePayment');
    cy.intercept('/plentysystems/doCreateMolliePaymentFromBasket').as('doCreateMolliePaymentFromBasket');
    cy.intercept('/plentysystems/doCreatePlentyPaymentFromMolliePayment').as('doCreatePlentyPaymentFromMolliePayment');
    cy.intercept('/plentysystems/doPlaceOrder').as('doPlaceOrder');
    cy.intercept('/plentysystems/getOrder').as('getOrder');

    checkout.checkMollieCreditCard().placeOrderButtons.click();
    cy.wait('@doAdditionalInformation');

    checkout.fillMollieCreditCardForm();
    cy.getByTestId('pay-creditcard-button').click();
    cy.wait('@doPreparePayment');

    cy.wait('@doCreateMolliePaymentFromBasket');
    cy.wait('@doCreatePlentyPaymentFromMolliePayment');

    paymentStatus.selectPaid();
    cy.window().then((win) => {
      const currentUrl = win.location.href;
      cy.intercept('/plentysystems/getMolliePaymentAndUpdateStatus').as('getMolliePaymentStatus');
      win.location.href = currentUrl.replace(TEST_SYSTEM_DOMAIN, 'http://localhost:3000');
      cy.wait('@getMolliePaymentStatus');
      cy.wait('@doPlaceOrder');
      cy.wait('@getOrder');
      checkout.displayFullyPaid();
    });
  });

  it('[feature] Check mollie PayPal and place a fully paid order', () => {
    cy.intercept('/plentysystems/doAdditionalInformation').as('doAdditionalInformation');
    cy.intercept('/plentysystems/doCreateMolliePaymentFromBasket').as('doCreateMolliePaymentFromBasket');
    cy.intercept('/plentysystems/doCreatePlentyPaymentFromMolliePayment').as('doCreatePlentyPaymentFromMolliePayment');
    cy.intercept('/plentysystems/doPreparePayment').as('doPreparePayment');
    cy.intercept('/plentysystems/doPlaceOrder').as('doPlaceOrder');
    cy.intercept('/plentysystems/getOrder').as('getOrder');

    checkout.checkMolliePayPal().placeOrderButtons.click();
    cy.wait(
      [
        '@doAdditionalInformation',
        '@doPreparePayment',
        '@doCreateMolliePaymentFromBasket',
        '@doCreatePlentyPaymentFromMolliePayment',
      ],
      { timeout: MOLLIE_REQUEST_TIMEOUT },
    );

    paymentStatus.selectPaid();
    cy.window().then((win) => {
      const currentUrl = win.location.href;
      cy.intercept('/plentysystems/getMolliePaymentAndUpdateStatus').as('getMolliePaymentStatus');
      win.location.href = currentUrl.replace(TEST_SYSTEM_DOMAIN, 'http://localhost:3000');
      cy.wait('@getMolliePaymentStatus');
      cy.wait('@doPlaceOrder');
      cy.wait('@getOrder');
      checkout.displayFullyPaid();
    });
  });

  it('[feature] Check mollie PayPal and place a failed paid order', () => {
    cy.intercept('/plentysystems/doAdditionalInformation').as('doAdditionalInformation');
    cy.intercept('/plentysystems/doPreparePayment').as('doPreparePayment');
    cy.intercept('/plentysystems/doCreateMolliePaymentFromBasket').as('doCreateMolliePaymentFromBasket');
    cy.intercept('/plentysystems/doCreatePlentyPaymentFromMolliePayment').as('doCreatePlentyPaymentFromMolliePayment');

    checkout.checkMolliePayPal().placeOrderButtons.click();
    cy.wait('@doAdditionalInformation', { timeout: MOLLIE_REQUEST_TIMEOUT });
    cy.wait('@doPreparePayment', { timeout: MOLLIE_REQUEST_TIMEOUT });
    cy.wait('@doCreateMolliePaymentFromBasket', { timeout: MOLLIE_REQUEST_TIMEOUT });
    cy.wait('@doCreatePlentyPaymentFromMolliePayment', { timeout: MOLLIE_REQUEST_TIMEOUT });

    paymentStatus.selectFailed();
    cy.window().then((win) => {
      const currentUrl = win.location.href;
      cy.intercept('/plentysystems/getMolliePaymentAndUpdateStatus').as('getMolliePaymentStatus');
      win.location.href = currentUrl.replace(TEST_SYSTEM_DOMAIN, 'http://localhost:3000');
      cy.wait('@getMolliePaymentStatus');
    });
    cy.url().should('include', '/checkout');
  });
});
