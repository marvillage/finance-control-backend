import { AppError } from "./errors.js";

const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

const parseIsoDateParts = (value: string) => {
  const match = isoDatePattern.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, value };
};

export const assertValidIsoDate = (
  value: string,
  fieldName: string,
  message = `${fieldName} must be a valid calendar date in YYYY-MM-DD format`,
) => {
  if (!parseIsoDateParts(value)) {
    throw new AppError(400, "INVALID_DATE", message, { field: fieldName, value });
  }
};

export const assertValidDateRange = (input: {
  startDate?: string;
  endDate?: string;
}) => {
  if (input.startDate) {
    assertValidIsoDate(input.startDate, "startDate");
  }

  if (input.endDate) {
    assertValidIsoDate(input.endDate, "endDate");
  }

  if (input.startDate && input.endDate && input.startDate > input.endDate) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "startDate must be less than or equal to endDate",
      {
        startDate: input.startDate,
        endDate: input.endDate,
      },
    );
  }
};
