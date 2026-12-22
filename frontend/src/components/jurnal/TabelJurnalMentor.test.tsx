
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TabelJurnalMentor from "./TabelJurnalMentor";

function renderTabel(props?: {
  urut?: "createdAt" | "statusReview";
  arah?: "asc" | "desc";
  onUrut?: (kolom: "createdAt" | "statusReview") => void;
}) {
  return render(
    <TabelJurnalMentor
      daftar={[]}
      urut={props?.urut ?? "createdAt"}
      arah={props?.arah ?? "asc"}
      onUrut={props?.onUrut ?? (() => {})}
    />,
  );
}

describe("TabelJurnalMentor", () => {
  it.each([
    ["createdAt", "asc", "ascending"],
    ["createdAt", "desc", "descending"],
    ["statusReview", "asc", "none"],
  ] as const)(
    "urut=%s arah=%s menghasilkan aria-sort=%s",
    (urut, arah, diharapkan) => {
      renderTabel({ urut, arah });

      expect(
        screen.getByRole("columnheader", { name: "Tanggal" }),
      ).toHaveAttribute(
        "aria-sort",
        urut === "createdAt" ? diharapkan : "none",
      );
    },
  );

  it("memanggil onUrut createdAt saat tombol Tanggal diklik", async () => {
    const user = userEvent.setup();
    const onUrut = vi.fn();

    renderTabel({ onUrut });

    await user.click(screen.getByRole("button", { name: "Tanggal" }));

    expect(onUrut).toHaveBeenCalledWith("createdAt");
    expect(onUrut).toHaveBeenCalledTimes(1);
  });

  it("memanggil onUrut statusReview saat tombol Status diklik", async () => {
    const user = userEvent.setup();
    const onUrut = vi.fn();

    renderTabel({ onUrut });

    await user.click(screen.getByRole("button", { name: "Status" }));

    expect(onUrut).toHaveBeenCalledWith("statusReview");
    expect(onUrut).toHaveBeenCalledTimes(1);
  });

  it("ikon panah tidak menjadi bagian dari nama kolom", () => {
    renderTabel();

    expect(
      screen.getByRole("columnheader", { name: "Tanggal" }),
    ).toBeInTheDocument();
  });
});
