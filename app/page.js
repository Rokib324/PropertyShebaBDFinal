import HeroSlider from "@/components/HeroSlider";
import Navbar from "@/components/Navbar";
import Categories from "@/components/Category";
import LandCard from "@/components/LandCard";
import ShowAllCategories from "@/components/ShowAllCategories";
import Footer from "@/components/Footer";
import Apartment from "@/components/Apartment";
import Interior from "@/components/Interior";
import CommercialSpace from "@/components/CommercialSpace";
import WhyUs from "@/components/WhyUs";
import Rent from "@/components/Rent";

export default function Home() {
  return (
    <div>
      <Navbar />
      <HeroSlider />
      <Categories />
      <section id="land">
        <LandCard />
      </section>
      <section id="apartment">
        <Apartment />
      </section>
      <section id="interior">
        <Interior />
      </section>
      <section id="commercial-space">
        <CommercialSpace />
      </section>
      <section id="rent">
        <Rent />
      </section>
      <ShowAllCategories />
      <WhyUs />
      <Footer />
    </div>
  );
}
