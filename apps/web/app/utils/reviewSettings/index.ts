import type { ReviewAutoPublish } from './types';

/** Values of the `reviewAutoPublish` setting. */
export const REVIEW_AUTO_PUBLISH_NO: ReviewAutoPublish = 'no';
export const REVIEW_AUTO_PUBLISH_LOGGED_IN: ReviewAutoPublish = 'loggedIn';
export const REVIEW_AUTO_PUBLISH_YES: ReviewAutoPublish = 'yes';

const REVIEW_AUTO_PUBLISH_VALUES: ReviewAutoPublish[] = [
  REVIEW_AUTO_PUBLISH_NO,
  REVIEW_AUTO_PUBLISH_LOGGED_IN,
  REVIEW_AUTO_PUBLISH_YES,
];

/**
 * Normalises a stored `reviewAutoPublish` value. Unknown or empty values fall back to `no`,
 * which matches the backend default (reviews stay hidden until released).
 */
export const toReviewAutoPublish = (value: string): ReviewAutoPublish =>
  REVIEW_AUTO_PUBLISH_VALUES.find((option) => option === value) ?? REVIEW_AUTO_PUBLISH_NO;

/**
 * Returns whether a new review is published immediately. Mirrors the rule the backend enforces.
 */
export const isReviewPublishedImmediately = (mode: ReviewAutoPublish, isLoggedIn: boolean): boolean =>
  mode === REVIEW_AUTO_PUBLISH_YES || (mode === REVIEW_AUTO_PUBLISH_LOGGED_IN && isLoggedIn);
