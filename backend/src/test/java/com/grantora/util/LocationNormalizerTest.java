package com.grantora.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LocationNormalizerTest {

    @Test
    void normalizesCaseWhitespaceAndInternalSpacingForDistricts() {
        assertEquals("chennai", LocationNormalizer.normalizeDistrictKey("Chennai"));
        assertEquals("chennai", LocationNormalizer.normalizeDistrictKey("chennai"));
        assertEquals("chennai", LocationNormalizer.normalizeDistrictKey("CHENNAI"));
        assertEquals("chennai", LocationNormalizer.normalizeDistrictKey(" Chennai "));
        assertEquals("chennai", LocationNormalizer.normalizeDistrictKey("Chennai  "));

        assertEquals("Chennai", LocationNormalizer.canonicalDistrictName("  chennai  "));
        assertEquals("New Delhi", LocationNormalizer.canonicalDistrictName("New   Delhi"));
        assertEquals("New Delhi", LocationNormalizer.canonicalDistrictName("new delhi"));
    }

    @Test
    void normalizesKnownStateVariantsAndCapitalization() {
        assertEquals("tamil nadu", LocationNormalizer.normalizeStateKey("Tamilnadu"));
        assertEquals("tamil nadu", LocationNormalizer.normalizeStateKey("Tamil Nadu"));
        assertEquals("tamil nadu", LocationNormalizer.normalizeStateKey("  TAMIL   NADU "));

        assertEquals("Tamil Nadu", LocationNormalizer.canonicalStateName("Tamilnadu"));
        assertEquals("Tamil Nadu", LocationNormalizer.canonicalStateName("tamil nadu"));
        assertEquals("Uttar Pradesh", LocationNormalizer.canonicalStateName("uttarpradesh"));
    }

    @Test
    void handlesNullAndBlankLocationsSafely() {
        assertEquals("unknown state", LocationNormalizer.normalizeStateKey(null));
        assertEquals("unknown district", LocationNormalizer.normalizeDistrictKey("   "));
        assertEquals("Unknown State", LocationNormalizer.canonicalStateName(null));
        assertEquals("Unknown District", LocationNormalizer.canonicalDistrictName(""));
    }
}
