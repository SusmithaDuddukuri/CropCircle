"use strict";

/**
 * Add crop growth observation validation
 * Standalone validation foundation for CropCircle.
 */

const REQUIRED_FIELDS = ["observationId", "fieldId", "plantHeight", "growthStage", "observedAt"];

function validate(record) {
    const errors = [];

    if (!record || typeof record !== "object" || Array.isArray(record)) {
        return {
            valid: false,
            errors: ["A record object is required."]
        };
    }

    for (const field of REQUIRED_FIELDS) {
        const value = record[field];

        if (value === undefined || value === null || value === "") {
            errors.push(field + " is required.");
        }
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

module.exports = {
    REQUIRED_FIELDS,
    validate
};
