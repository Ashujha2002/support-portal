
export class LocalStorageTicketRepository {

  constructor(storage, key = "northstar-support-tickets") {

    if (!storage) {
      throw new Error("A storage dependency is required.");
    }

    this.storage = storage;
    this.key = key;
  }

  getAll() {

    let savedTickets;

    try {

      savedTickets = this.storage.getItem(this.key);

    } catch {

      throw new Error(
        "Browser storage is unavailable. Please check your browser settings."
      );

    }

    if (savedTickets === null) {
      return [];
    }

    let tickets;

    try {

      tickets = JSON.parse(savedTickets);

    } catch {

      throw new Error(
        "Saved ticket data could not be read. Existing data has not been changed."
      );

    }

    if (
      !Array.isArray(tickets) ||
      tickets.some(ticket =>
        !ticket ||
        typeof ticket.id !== "string" ||
        typeof ticket.email !== "string"
      )
    ) {

      throw new Error(
        "Saved ticket data is invalid. Existing data has not been changed."
      );

    }

    return tickets;
  }

  save(ticket) {

    const tickets = this.getAll();

    if (tickets.some(item => item.id === ticket.id)) {

      throw new Error(
        "A ticket with this reference already exists."
      );

    }

    tickets.push(ticket);

    try {

      this.storage.setItem(
        this.key,
        JSON.stringify(tickets)
      );

    } catch {

      throw new Error(
        "Unable to save the ticket. Browser storage may be full or unavailable."
      );

    }

    return ticket;
  }

  findByIdAndEmail(ticketId, email) {

    if (
      typeof ticketId !== "string" ||
      typeof email !== "string"
    ) {
      return null;
    }

    const normalizedId = ticketId.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedId || !normalizedEmail) {
      return null;
    }

    const tickets = this.getAll();

    return tickets.find(ticket =>
      ticket.id.toLowerCase() === normalizedId &&
      ticket.email.toLowerCase() === normalizedEmail
    ) || null;
  }
}
