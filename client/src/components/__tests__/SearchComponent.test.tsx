import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SearchComponent from "../SearchComponent";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
  }),
}));

describe("SearchComponent", () => {
  it("submits the filled search form and calls onSearch", async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchComponent onSearch={onSearch} loading={false} />);

    const input = screen.getByLabelText(/summoner/i);
    await user.clear(input);
    await user.type(input, "Khoji#777");
    await user.selectOptions(screen.getByLabelText(/region/i), "euw1");
    await user.click(screen.getByRole("button", { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith({
      gameName: "Khoji",
      tagLine: "777",
      region: "euw1",
    });
  });

  it("navigates to player route if onSearch is not provided", async () => {
    const user = userEvent.setup();

    render(<SearchComponent loading={false} />);

    const input = screen.getByLabelText(/summoner/i);
    await user.clear(input);
    await user.type(input, "Faker#KR1");
    await user.selectOptions(screen.getByLabelText(/region/i), "kr");
    await user.click(screen.getByRole("button", { name: /search/i }));

    expect(mockPush).toHaveBeenCalledWith("/summoner/kr/Faker-KR1");
  });

  it("disables form controls while loading", () => {
    render(<SearchComponent loading={true} />);

    expect(screen.getByLabelText(/summoner/i)).toBeDisabled();
    expect(screen.getByLabelText(/region/i)).toBeDisabled();
  });
});