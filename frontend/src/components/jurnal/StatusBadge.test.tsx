
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StatusReview } from "../../api/types";
import StatusBadge from "./StatusBadge";

describe("StatusBadge", () => {
  it.each<[StatusReview, string]>([
    ["belum", "Belum direview"],
    ["disetujui", "Disetujui"],
    ["revisi", "Perlu revisi"],
  ])(
    "status %s ditampilkan dengan teks %s, bukan hanya warna",
    (status, teks) => {
      render(<StatusBadge status={status} />);
      expect(screen.getByText(teks)).toBeInTheDocument();
    },
  );
});
