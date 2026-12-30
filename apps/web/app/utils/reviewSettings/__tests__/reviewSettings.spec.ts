import { describe, it, expect } from 'vitest';
import {
  isReviewPublishedImmediately,
  toReviewAutoPublish,
  REVIEW_AUTO_PUBLISH_LOGGED_IN,
  REVIEW_AUTO_PUBLISH_NO,
  REVIEW_AUTO_PUBLISH_YES,
} from '../index';

describe('reviewSettings', () => {
  describe('toReviewAutoPublish', () => {
    it('should keep known values', () => {
      expect(toReviewAutoPublish('yes')).toBe(REVIEW_AUTO_PUBLISH_YES);
      expect(toReviewAutoPublish('loggedIn')).toBe(REVIEW_AUTO_PUBLISH_LOGGED_IN);
      expect(toReviewAutoPublish('no')).toBe(REVIEW_AUTO_PUBLISH_NO);
    });

    it('should fall back to no for empty or unknown values', () => {
      expect(toReviewAutoPublish('')).toBe(REVIEW_AUTO_PUBLISH_NO);
      expect(toReviewAutoPublish('always')).toBe(REVIEW_AUTO_PUBLISH_NO);
    });
  });

  describe('isReviewPublishedImmediately', () => {
    it('should never publish immediately when set to no', () => {
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_NO, true)).toBe(false);
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_NO, false)).toBe(false);
    });

    it('should publish immediately only for logged-in users when set to loggedIn', () => {
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_LOGGED_IN, true)).toBe(true);
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_LOGGED_IN, false)).toBe(false);
    });

    it('should always publish immediately when set to yes', () => {
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_YES, true)).toBe(true);
      expect(isReviewPublishedImmediately(REVIEW_AUTO_PUBLISH_YES, false)).toBe(true);
    });
  });
});
