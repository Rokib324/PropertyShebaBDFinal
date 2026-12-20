import ListingDetailView from "@/components/ListingDetailView";

export default function ApartmentDetailPage({ params }) {
  return <ListingDetailView params={params} kind="apartment" />;
}
