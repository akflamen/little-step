import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Landing } from "@/components/Landing";

describe("Landing", () => {
  it("renders headline, one call button, AI notice and privacy notice", () => {
    render(<Landing onStart={() => {}} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/alone/i);

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveTextContent(/start conversation/i);

    expect(screen.getByText(/an AI companion, not a human and not a therapist/i)).toBeInTheDocument();
    expect(screen.getByText(/do not record or keep your conversations/i)).toBeInTheDocument();
    expect(screen.getByText(/Sarvam AI/i)).toBeInTheDocument();
  });

  it("has no text input or chat box", () => {
    render(<Landing onStart={() => {}} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("calls onStart once when the button is pressed", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();
    render(<Landing onStart={onStart} />);

    await user.click(screen.getByRole("button", { name: /start a conversation/i }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
