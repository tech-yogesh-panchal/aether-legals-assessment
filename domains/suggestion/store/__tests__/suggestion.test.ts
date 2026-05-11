import { describe, it, expect, beforeEach } from "vitest";
import { useSuggestionStore } from "@/domains/suggestion/store";

const range = { from: 10, to: 20, text: "original text" };

beforeEach(() => {
  useSuggestionStore.setState({ suggestion: null, lastAcceptedChange: null });
});

describe("startSuggestion", () => {
  it("creates a suggestion in loading state", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "make it shorter");
    const { suggestion } = useSuggestionStore.getState();

    expect(suggestion).not.toBeNull();
    expect(suggestion!.id).toBe(id);
    expect(suggestion!.state.status).toBe("loading");
    expect(suggestion!.originalText).toBe("original text");
    expect(suggestion!.instruction).toBe("make it shorter");
  });

  it("replaces any existing suggestion", () => {
    useSuggestionStore.getState().startSuggestion(range, "first");
    useSuggestionStore.getState().startSuggestion(range, "second");

    const { suggestion } = useSuggestionStore.getState();
    expect(suggestion!.instruction).toBe("second");
  });
});

describe("resolveSuggestion", () => {
  it("transitions loading → pending with proposed text", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().resolveSuggestion(id, "proposed text");

    const { suggestion } = useSuggestionStore.getState();
    expect(suggestion!.state.status).toBe("pending");
    if (suggestion!.state.status === "pending") {
      expect(suggestion!.state.proposedText).toBe("proposed text");
    }
  });

  it("ignores a stale id", () => {
    useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().resolveSuggestion("wrong-id", "proposed text");

    const { suggestion } = useSuggestionStore.getState();
    expect(suggestion!.state.status).toBe("loading");
  });
});

describe("failSuggestion", () => {
  it("transitions loading → error with message", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().failSuggestion(id, "Network error");

    const { suggestion } = useSuggestionStore.getState();
    expect(suggestion!.state.status).toBe("error");
    if (suggestion!.state.status === "error") {
      expect(suggestion!.state.message).toBe("Network error");
    }
  });

  it("ignores a stale id", () => {
    useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().failSuggestion("wrong-id", "Network error");

    const { suggestion } = useSuggestionStore.getState();
    expect(suggestion!.state.status).toBe("loading");
  });
});

describe("acceptSuggestion", () => {
  it("clears the suggestion", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().resolveSuggestion(id, "proposed");
    useSuggestionStore.getState().acceptSuggestion(id);

    expect(useSuggestionStore.getState().suggestion).toBeNull();
  });

  it("ignores a stale id", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().resolveSuggestion(id, "proposed");
    useSuggestionStore.getState().acceptSuggestion("wrong-id");

    expect(useSuggestionStore.getState().suggestion).not.toBeNull();
  });
});

describe("rejectSuggestion", () => {
  it("clears the suggestion", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().rejectSuggestion(id);

    expect(useSuggestionStore.getState().suggestion).toBeNull();
  });
});

describe("lastAcceptedChange", () => {
  it("stores and clears last accepted change", () => {
    useSuggestionStore.getState().setLastAcceptedChange({ id: "abc", originalText: "old" });
    expect(useSuggestionStore.getState().lastAcceptedChange).toEqual({ id: "abc", originalText: "old" });

    useSuggestionStore.getState().clearLastAcceptedChange();
    expect(useSuggestionStore.getState().lastAcceptedChange).toBeNull();
  });
});

describe("full lifecycle", () => {
  it("idle → loading → pending → accepted", () => {
    expect(useSuggestionStore.getState().suggestion).toBeNull();

    const id = useSuggestionStore.getState().startSuggestion(range, "make it shorter");
    expect(useSuggestionStore.getState().suggestion!.state.status).toBe("loading");

    useSuggestionStore.getState().resolveSuggestion(id, "shorter text");
    expect(useSuggestionStore.getState().suggestion!.state.status).toBe("pending");

    useSuggestionStore.getState().acceptSuggestion(id);
    expect(useSuggestionStore.getState().suggestion).toBeNull();
  });

  it("idle → loading → error → cleared", () => {
    const id = useSuggestionStore.getState().startSuggestion(range, "simplify");
    useSuggestionStore.getState().failSuggestion(id, "timeout");

    expect(useSuggestionStore.getState().suggestion!.state.status).toBe("error");

    useSuggestionStore.getState().clearSuggestion();
    expect(useSuggestionStore.getState().suggestion).toBeNull();
  });
});
