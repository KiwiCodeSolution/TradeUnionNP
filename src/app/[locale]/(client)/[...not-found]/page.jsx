import { notFound } from "next/navigation";

// notFound() у generateMetadata спрацьовує до стримінгу (loading.jsx) → справжній статус 404, а не 200.
export function generateMetadata() {
  notFound();
}

export default function NotFoundDummy() {
  notFound();
}
