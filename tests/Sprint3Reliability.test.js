
import { describe, it, expect, vi } from "vitest";

import {
  validateTicketInput
} from "../src/TicketValidator.js";

import {
  TicketService
} from "../src/TicketService.js";

import {
  LocalStorageTicketRepository
} from "../src/LocalStorageTicketRepository.js";

const validInput = {
  name: "Alex Morgan",
  email: "alex@example.com",
  orderNumber: "ORD-3001",
  category: "Delivery Issue",
  description: "My order has not arrived yet."
};

function createFakeStorage() {

  const data = new Map();

  return {

    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },

    setItem(key, value) {
      data.set(key, value);
    }

  };
}

describe("Sprint 3 validation improvements", () => {

  it("handles null input without crashing", () => {

    const result = validateTicketInput(null);

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Customer name is required."
    );

  });

  it("rejects a category that is not supported", () => {

    const result = validateTicketInput({
      ...validInput,
      category: "Unknown Category"
    });

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Please select a valid issue category."
    );

  });

  it("rejects a name containing only spaces", () => {

    const result = validateTicketInput({
      ...validInput,
      name: "   "
    });

    expect(result.valid).toBe(false);

  });

  it("rejects a non-text order number", () => {

    const result = validateTicketInput({
      ...validInput,
      orderNumber: 12345
    });

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Order number must be text."
    );

  });

  it("accepts a request without an order number", () => {

    const result = validateTicketInput({
      ...validInput,
      orderNumber: ""
    });

    expect(result.valid).toBe(true);

  });

});

describe("Sprint 3 storage reliability", () => {

  it("handles damaged JSON without overwriting it", () => {

    const storage = {
      getItem: vi.fn(() => "{invalid-json"),
      setItem: vi.fn()
    };

    const repository =
      new LocalStorageTicketRepository(storage);

    expect(() => repository.save({
      id: "NST-TEST",
      email: "alex@example.com"
    })).toThrow("Saved ticket data could not be read.");

    expect(storage.setItem).not.toHaveBeenCalled();

  });

  it("rejects invalid stored data structures", () => {

    const storage = {
      getItem: () => JSON.stringify({ invalid: true }),
      setItem: vi.fn()
    };

    const repository =
      new LocalStorageTicketRepository(storage);

    expect(() => repository.getAll()).toThrow(
      "Saved ticket data is invalid."
    );

  });

  it("rejects invalid stored ticket records", () => {

    const storage = {
      getItem: () => JSON.stringify([null]),
      setItem: vi.fn()
    };

    const repository =
      new LocalStorageTicketRepository(storage);

    expect(() => repository.getAll()).toThrow(
      "Saved ticket data is invalid."
    );

  });

  it("handles unavailable browser storage", () => {

    const storage = {
      getItem() {
        throw new Error("Storage blocked");
      },
      setItem: vi.fn()
    };

    const repository =
      new LocalStorageTicketRepository(storage);

    expect(() => repository.getAll()).toThrow(
      "Browser storage is unavailable."
    );

  });

  it("handles a failed ticket save", () => {

    const storage = {
      getItem: () => null,

      setItem() {
        throw new Error("Storage full");
      }
    };

    const repository =
      new LocalStorageTicketRepository(storage);

    expect(() => repository.save({
      id: "NST-TEST",
      email: "alex@example.com"
    })).toThrow("Unable to save the ticket.");

  });

  it("preserves tickets across repository instances", () => {

    const storage = createFakeStorage();

    const firstRepository =
      new LocalStorageTicketRepository(storage);

    const ticket = {
      id: "NST-PERSIST-001",
      email: "alex@example.com",
      status: "Open"
    };

    firstRepository.save(ticket);

    const secondRepository =
      new LocalStorageTicketRepository(storage);

    expect(
      secondRepository.findByIdAndEmail(
        "nst-persist-001",
        "ALEX@example.com"
      )
    ).toEqual(ticket);

    expect(
      secondRepository.findByIdAndEmail(
        "NST-PERSIST-001",
        "wrong@example.com"
      )
    ).toBeNull();

  });

});

describe("Sprint 3 tracking reliability", () => {

  it("rejects non-text tracking inputs without crashing", () => {

    const repository = {
      findByIdAndEmail: vi.fn()
    };

    const service = new TicketService(repository);

    expect(
      service.findTicket(12345, "alex@example.com")
    ).toBeNull();

    expect(
      service.findTicket("NST-TEST", null)
    ).toBeNull();

    expect(
      repository.findByIdAndEmail
    ).not.toHaveBeenCalled();

  });

});
