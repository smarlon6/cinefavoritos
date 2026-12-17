import "server-only";
import { adminDb } from "./firebase-admin";

export type Review = {
  uid: string;
  autor: string;
  rating: number;
  comment: string;
  criadoEm: Date | null;
};

export async function listReviews(movieId: string): Promise<Review[]> {
  const snapshot = await adminDb
    .collection("movies")
    .doc(movieId)
    .collection("reviews")
    .orderBy("criadoEm", "desc")
    .limit(20)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      uid: doc.id,
      autor: data.autor,
      rating: data.rating,
      comment: data.comment,
      criadoEm: data.criadoEm?.toDate?.() ?? null,
    };
  });
}