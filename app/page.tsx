import Header from "./component/Header/Header";
import HeroSection from "./pages/heroSection/HeroSection";
import InfoSection from "./pages/infoSection/InfoSection";
import Footer from "./component/Footer/Footer";
import ReservationProvider from "./component/reservation/ReservationProvider";

export default function Home() {
  return (
    <ReservationProvider>
      <Header />
      <main>
        <HeroSection />
        <InfoSection />
      </main>
      <Footer />
    </ReservationProvider>
  );
}
