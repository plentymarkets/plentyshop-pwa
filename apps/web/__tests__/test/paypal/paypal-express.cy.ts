import { CartPageObject } from '../../support/pageObjects/CartPageObject';
import { ReadonlyCheckoutPageObject } from '../../support/pageObjects/ReadonlyCheckoutPageObject';
import { MyAccountPageObject } from '../../support/pageObjects/MyAccountPageObject';
import { paths } from '../../../app/utils/paths';

const myAccount: MyAccountPageObject = new MyAccountPageObject();
const readonlyCheckout = new ReadonlyCheckoutPageObject();
const cartPage = new CartPageObject();

beforeEach(() => {
  cy.resetPopupStub();
  cy.clearCookies();
  cy.addToCart();
});

describe('PayPal Express Flows', () => {
  it('[feature] Guest Flow', () => {
    cy.intercept('/plentysystems/getPayPalSettings').as('getPayPalSettings');
    cy.intercept('/plentysystems/getSession').as('getSession');
    cy.visitAndHydrate(`/de${paths.cart}`);
    cy.wait(['@getSession', '@getPayPalSettings']);
    cy.env(['E2E_TEST_PAYPAL_EMAIL', 'E2E_TEST_PAYPAL_PASSWORD']).then(
      ({ E2E_TEST_PAYPAL_EMAIL, E2E_TEST_PAYPAL_PASSWORD }) => {
        cy.paypalFlow(E2E_TEST_PAYPAL_EMAIL ?? '', E2E_TEST_PAYPAL_PASSWORD ?? '', true);
      },
    );
    readonlyCheckout.waitUntilDataIsLoaded().acceptTerms().placeOrderButton().displaySuccessPage().displayFullyPaidDe();
  });

  it('[feature] User Flow', () => {
    cy.intercept('/plentysystems/doLogin').as('doLogin');
    cy.intercept('/plentysystems/getSession').as('getSession');

    cy.visitAndHydrate(paths.authLogin);

    myAccount.successLogin();
    cy.wait('@doLogin');
    cy.wait('@getSession');

    // Login reloads the page; wait for the new page to hydrate so the cart link navigates client-side
    cy.location('pathname').should('eq', paths.home);
    cy.get('body.hydrated');

    cartPage.openCart();
    cy.env(['E2E_TEST_PAYPAL_EMAIL', 'E2E_TEST_PAYPAL_PASSWORD']).then(
      ({ E2E_TEST_PAYPAL_EMAIL, E2E_TEST_PAYPAL_PASSWORD }) => {
        cy.paypalFlow(E2E_TEST_PAYPAL_EMAIL ?? '', E2E_TEST_PAYPAL_PASSWORD ?? '', false);
      },
    );

    readonlyCheckout.waitUntilDataIsLoaded().acceptTerms().placeOrderButton().displaySuccessPage().displayFullyPaidEn();
  });
});
