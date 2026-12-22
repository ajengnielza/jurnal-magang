
import { pesanUntukPengguna } from "../../api/pesan";
import { useReviewDetailOptimistis } from "../../hooks/jurnal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

interface ReviewCepatDetailProps {
  id: number;
}

// Alat latihan untuk mengamati pembaruan optimistis
export default function ReviewCepatDetail({
  id,
}: ReviewCepatDetailProps) {
  const review = useReviewDetailOptimistis(id);

  return (
    <div>
      <p>
        <Button
          size="sm"
          disabled={review.isPending}
          onClick={() =>
            review.mutate({
              statusReview: "disetujui",
              catatan: "Disetujui lewat review cepat.",
            })
          }
        >
          Setujui cepat
        </Button>{" "}

        <Button
          size="sm"
          variant="secondary"
          disabled={review.isPending}
          onClick={() =>
            review.mutate({
              statusReview: "belum",
            })
          }
        >
          Kembalikan ke belum
        </Button>
      </p>

      {review.isError && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(review.error)}</p>
        </Alert>
      )}
    </div>
  );
}
