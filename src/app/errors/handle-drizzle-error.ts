import httpStatus from "http-status";
import { IErrorResponse } from "../types/error-response";

const handleDrizzleError = (err: any): IErrorResponse => {
  let statusCode = httpStatus.INTERNAL_SERVER_ERROR as number;
  let message = "Database Error!";
  const errorSources = [];

  // PostgreSQL Error Codes
  switch (err.code) {
    case "23505": // Unique constraint violation
      statusCode = httpStatus.CONFLICT;
      message = "Duplicate Entry Error!";
      const field = extractFieldName(err);
      errorSources.push({
        path: field,
        message: `${field} already exists`,
      });
      break;

    case "23503": // Foreign key constraint violation
      statusCode = httpStatus.BAD_REQUEST;
      message = "Foreign Key Constraint Error!";
      errorSources.push({
        path: err.constraint || "relation",
        message: "Referenced record does not exist",
      });
      break;

    case "23502": // Not null constraint violation
      statusCode = httpStatus.BAD_REQUEST;
      message = "Required Field Missing!";
      errorSources.push({
        path: err.column || "field",
        message: `${err.column || "This field"} is required`,
      });
      break;

    case "23514": // Check constraint violation
      statusCode = httpStatus.BAD_REQUEST;
      message = "Validation Constraint Error!";
      errorSources.push({
        path: err.constraint || "field",
        message: "Value does not meet the required constraints",
      });
      break;

    case "22P02": // Invalid text representation
      statusCode = httpStatus.BAD_REQUEST;
      message = "Invalid Data Type!";
      errorSources.push({
        path: "input",
        message: "Invalid data type provided",
      });
      break;

    case "22003": // Numeric value out of range
      statusCode = httpStatus.BAD_REQUEST;
      message = "Value Out of Range!";
      errorSources.push({
        path: err.column || "field",
        message: "Numeric value is out of acceptable range",
      });
      break;

    case "42703": // Undefined column
      statusCode = httpStatus.BAD_REQUEST;
      message = "Invalid Field Error!";
      errorSources.push({
        path: "column",
        message: "Column does not exist",
      });
      break;

    case "42P01": // Undefined table
      statusCode = httpStatus.INTERNAL_SERVER_ERROR;
      message = "Database Configuration Error!";
      errorSources.push({
        path: "table",
        message: "Table does not exist in database",
      });
      break;

    case "42501": // Insufficient privilege
      statusCode = httpStatus.FORBIDDEN;
      message = "Database Permission Error!";
      errorSources.push({
        path: "permission",
        message: "Insufficient privileges to perform this operation",
      });
      break;

    default:
      statusCode = httpStatus.INTERNAL_SERVER_ERROR;
      message = "Database Operation Failed!";
      errorSources.push({
        path: "database",
        message: err.message || "An unknown database error occurred",
      });
  }

  return {
    statusCode,
    message,
    errorSources,
  };
};

// Helper: Extract field name from PostgreSQL error
const extractFieldName = (err: any): string => {
  // Try to get from column property first
  if (err.column) {
    return err.column;
  }

  // Try to extract from constraint name
  if (err.constraint) {
    return err.constraint
      .replace(/_unique$/i, "")
      .replace(/_key$/i, "")
      .replace(/^unique_/i, "")
      .replace(/_pkey$/i, "")
      .replace(/^[^_]+_/i, ""); // Remove table name prefix
  }

  // Try to extract from detail message
  if (err.detail) {
    const match = err.detail.match(
      /Key KATEX_INLINE_OPEN([^)]+)KATEX_INLINE_CLOSE/i
    );
    if (match) {
      return match[1];
    }
  }

  return "field";
};

export default handleDrizzleError;
