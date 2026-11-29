
const allowedCategories = [
  "Order Issue",
  "Billing Issue",
  "Delivery Issue",
  "Account Issue",
  "Other"
];

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateTicketInput(input = {}) {

  const errors = [];

  const data =
    input && typeof input === "object" ? input : {};

  const name = cleanText(data.name);
  const email = cleanText(data.email);
  const category = cleanText(data.category);
  const description = cleanText(data.description);

  if (!name) {
    errors.push("Customer name is required.");
  }

  if (!email) {
    errors.push("Email address is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Please enter a valid email address.");
  }

  if (!category) {
    errors.push("Please select an issue category.");
  } else if (!allowedCategories.includes(category)) {
    errors.push("Please select a valid issue category.");
  }

  if (!description) {
    errors.push("Issue description is required.");
  } else if (description.length < 10) {
    errors.push("Description must contain at least 10 characters.");
  }

  if (
    data.orderNumber != null &&
    typeof data.orderNumber !== "string"
  ) {
    errors.push("Order number must be text.");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
