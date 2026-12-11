import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ImageSlot } from "@/components/admin/ImageSlot";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
beforeAll(() => {
  URL.createObjectURL = () => "blob:preview";
  URL.revokeObjectURL = () => undefined;
});
afterEach(cleanup);

describe("ImageSlot for a certificate picture", () => {
  it("shows a preview with OK and Edit once a file is chosen", () => {
    render(<ImageSlot target="certificate-image" id="a" label="Certificate image" base={null} />);
    expect(screen.queryByRole("button", { name: /ok, upload/i })).toBeNull();
    const input = document.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "scan.png", { type: "image/png" })] } });
    expect(screen.getByAltText("Preview of the chosen picture")).toBeTruthy();
    expect(screen.getByRole("button", { name: /ok, upload/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /edit picture/i }));
    expect(screen.getByRole("button", { name: "Apply changes" })).toBeTruthy();
    expect(screen.getByLabelText("Zoom")).toBeTruthy();
  });

  it("offers to edit the picture that is already stored", () => {
    render(<ImageSlot target="certificate-image" id="a" label="Certificate image" base="certificates/x" />);
    expect(screen.getByRole("button", { name: /edit current picture/i })).toBeTruthy();
  });
});
