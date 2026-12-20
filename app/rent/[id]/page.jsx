import ListingDetailView from "@/components/ListingDetailView";

export default function RentDetailPage({ params }) {
  return <ListingDetailView params={params} kind="rent" />;
}
