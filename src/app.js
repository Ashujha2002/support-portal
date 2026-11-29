
import { TicketService } from "./TicketService.js";
import { LocalStorageTicketRepository } from "./LocalStorageTicketRepository.js";

// Create the service when needed so that unavailable
// browser storage does not stop the entire page from loading.
function getTicketService() {

  try {

    const repository =
      new LocalStorageTicketRepository(
        window.localStorage
      );

    return new TicketService(repository);

  } catch {

    throw new Error(
      "Browser storage is unavailable. Please check your browser settings and try again."
    );

  }
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = `${type}-message`;
}

// Form elements
const requestForm = document.getElementById("requestForm");
const message = document.getElementById("formMessage");

const referencePanel = document.getElementById("referencePanel");
const generatedReference = document.getElementById("generatedReference");
const copyReference = document.getElementById("copyReference");
const copyStatus = document.getElementById("copyStatus");

const trackingForm = document.getElementById("trackingForm");
const trackingMessage = document.getElementById("trackingMessage");

// Submit a support request
requestForm.addEventListener("submit", event => {
  event.preventDefault();

  message.textContent = "";
  message.className = "";

  referencePanel.hidden = true;
  generatedReference.value = "";
  copyStatus.textContent = "";

  const formData = new FormData(requestForm);

  const input = {
    name: formData.get("name"),
    email: formData.get("email"),
    orderNumber: formData.get("orderNumber"),
    category: formData.get("category"),
    description: formData.get("description")
  };

  try {
    const ticketService = getTicketService();
    const ticket = ticketService.createTicket(input);

    showMessage(
      message,
      "Your support request was submitted successfully. " +
      "Your ticket status is Open.",
      "success"
    );

    generatedReference.value = ticket.id;
    referencePanel.hidden = false;

    requestForm.reset();

  } catch (error) {

    showMessage(
      message,
      error.message || "Unable to save your support request.",
      "error"
    );
  }
});

// Copy generated ticket reference
copyReference.addEventListener("click", async () => {

  const reference = generatedReference.value;

  if (!reference) {
    return;
  }

  try {
    if (!navigator.clipboard) {
      throw new Error("Clipboard unavailable.");
    }

    await navigator.clipboard.writeText(reference);

    copyStatus.textContent = "Ticket reference copied successfully.";

  } catch {
    generatedReference.focus();
    generatedReference.select();

    copyStatus.textContent =
      "Automatic copying is unavailable. Press Ctrl+C to copy the selected reference.";
  }

});

// Track an existing support request
trackingForm.addEventListener("submit", event => {
  event.preventDefault();

  trackingMessage.textContent = "";
  trackingMessage.className = "";

  const formData = new FormData(trackingForm);

  const ticketId = formData.get("ticketId");
  const email = formData.get("trackingEmail");

  try {

    const ticketService = getTicketService();

    const ticket = ticketService.findTicket(ticketId, email);

    if (!ticket) {

      showMessage(
        trackingMessage,
        "No support request was found. Please check your ticket reference and email address.",
        "error"
      );

      return;
    }

    const ticketDetails =
      `Ticket found successfully\n\n` +
      `Ticket Reference: ${ticket.id}\n` +
      `Customer Name: ${ticket.name}\n` +
      `Email: ${ticket.email}\n` +
      `Order Number: ${ticket.orderNumber || "Not provided"}\n` +
      `Issue Category: ${ticket.category}\n` +
      `Description: ${ticket.description}\n` +
      `Status: ${ticket.status}\n` +
      `Submitted: ${ticket.createdAt}`;

    showMessage(
      trackingMessage,
      ticketDetails,
      "success"
    );

  } catch {

    showMessage(
      trackingMessage,
      "Unable to retrieve your ticket. Please check whether browser storage is available and try again.",
      "error"
    );

  }

});
